/**
 * © 2026 María Esther Espinoza Juárez · EpartnerLAB. Todos los derechos reservados.
 * Módulo de integración con Firebase Authentication, Cloud Firestore y Analytics.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-analytics.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  deleteUser
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBt-oGmCo-ciOoJrYxsdNW_jU1ntPhb5aU',
  authDomain: 'epartnerlab.firebaseapp.com',
  projectId: 'epartnerlab',
  storageBucket: 'epartnerlab.firebasestorage.app',
  messagingSenderId: '1057835378363',
  appId: '1:1057835378363:web:5cd3751b0934387c35ab9e',
  measurementId: 'G-74R216FXXT'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Analytics se activa solo cuando el navegador/entorno lo soporta
isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app);
  })
  .catch(() => {});

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function mapFirebaseError(err) {
  const code = (err && err.code) || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este correo ya está registrado. Inicia sesión con tu contraseña o recupérala.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'Ingresa un correo electrónico válido.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera unos minutos antes de reintentar.';
    case 'auth/requires-recent-login':
      return 'Por seguridad, cierra sesión y vuelve a iniciar sesión antes de eliminar tu cuenta.';
    case 'permission-denied':
      return 'Permisos insuficientes en Cloud Firestore. Revisa las reglas de seguridad de tu proyecto Firebase.';
    case 'unavailable':
      return 'Servicio temporalmente no disponible. Verifica tu conexión a internet.';
    default:
      return (err && err.message) || 'Ocurrió un error inesperado al conectar con Firebase.';
  }
}

function computeMetrics(completedCodes) {
  const codes = Array.from(new Set((completedCodes || []).map((c) => String(c).toUpperCase())));
  const counts = { docente: 0, admin: 0, homeschool: 0 };
  codes.forEach((c) => {
    if (c === 'P1' || c === 'P2' || c === 'P3') counts.docente++;
    else if (c === 'P4' || c === 'P5' || c === 'P6') counts.admin++;
    else if (c === 'P7' || c === 'P8' || c === 'P9') counts.homeschool++;
  });

  const total = codes.length;
  let lineaDominante = 'Explorando';
  if (total > 0) {
    if (counts.docente >= counts.admin && counts.docente >= counts.homeschool) {
      lineaDominante = 'Rol Docente';
    } else if (counts.admin >= counts.homeschool) {
      lineaDominante = 'Socio Digital · Administración';
    } else {
      lineaDominante = 'Familias Homeschool';
    }
  }

  return {
    completedPieces: codes,
    totalCompletadas: total,
    avancePorcentaje: Math.round((total / 9) * 100),
    lineaDominante,
    nivelActual: total >= 6 ? 'Avanzado' : total >= 3 ? 'Intermedio' : 'Básico',
    desbloqueo50Off: total >= 3 ? 'Desbloqueado' : 'Pendiente'
  };
}

async function loadUserRecord(uid, authUser) {
  try {
    const userRef = doc(db, 'usuarios', uid);
    const userSnap = await getDoc(userRef);

    let data;
    if (!userSnap.exists()) {
      data = {
        uid,
        correo: (authUser && authUser.email) || '',
        nombre: (authUser && authUser.displayName) || 'Participante',
        perfil: 'Docente',
        consentimiento: true,
        mayorDe18: true,
        completedPieces: [],
        totalCompletadas: 0,
        avancePorcentaje: 0,
        lineaDominante: 'Explorando',
        nivelActual: 'Básico',
        desbloqueo50Off: 'Pendiente',
        accesoBasicoCompleto: false,
        cursosHabilitados: [],
        reservasPulso: [],
        votosSecundaria: [],
        fechaRegistro: serverTimestamp(),
        ultimaActividad: serverTimestamp()
      };
      await setDoc(userRef, data, { merge: true });
    } else {
      data = userSnap.data() || {};
    }

    const labsRef = collection(db, 'usuarios', uid, 'laboratorios');
    const labsSnap = await getDocs(labsRef);
    const laboratorios = [];
    labsSnap.forEach((docItem) => {
      const d = docItem.data() || {};
      laboratorios.push({
        id: docItem.id,
        pieceId: d.pieceId || null,
        pieceCode: d.pieceCode || null,
        pieza: d.pieza || d.titulo || 'Entregable',
        titulo: d.titulo || d.pieza || 'Entregable',
        linea: d.linea || 'Rol Docente',
        texto: d.texto || '',
        fecha: d.fechaISO || todayISO(),
        updatedMs: Number(d.updatedMs) || 0
      });
    });

    laboratorios.sort((a, b) => b.updatedMs - a.updatedMs);

    const metrics = computeMetrics(data.completedPieces || []);
    return {
      uid,
      correo: data.correo || (authUser && authUser.email) || '',
      nombre: data.nombre || (authUser && authUser.displayName) || 'Participante',
      perfil: data.perfil || 'Docente',
      completedPieces: metrics.completedPieces,
      totalCompletadas: metrics.totalCompletadas,
      avancePorcentaje: metrics.avancePorcentaje,
      lineaDominante: metrics.lineaDominante,
      nivelActual: metrics.nivelActual,
      desbloqueo50Off: metrics.desbloqueo50Off,
      accesoBasicoCompleto: Boolean(data.accesoBasicoCompleto),
      cursosHabilitados: Array.isArray(data.cursosHabilitados) ? data.cursosHabilitados : [],
      reservasPulso: Array.isArray(data.reservasPulso) ? data.reservasPulso : [],
      votosSecundaria: Array.isArray(data.votosSecundaria) ? data.votosSecundaria : [],
      laboratorios
    };
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function registerWithEmail({ email, password, nombre, perfil }) {
  try {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(nombre || 'Participante').trim();
    const cleanRole = perfil || 'Docente';

    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    const user = cred.user;
    await updateProfile(user, { displayName: cleanName });

    const userDoc = {
      uid: user.uid,
      correo: user.email || cleanEmail,
      nombre: cleanName,
      perfil: cleanRole,
      consentimiento: true,
      mayorDe18: true,
      completedPieces: [],
      totalCompletadas: 0,
      avancePorcentaje: 0,
      lineaDominante: 'Explorando',
      nivelActual: 'Básico',
      desbloqueo50Off: 'Pendiente',
      accesoBasicoCompleto: false,
      cursosHabilitados: [],
      reservasPulso: [],
      votosSecundaria: [],
      fechaRegistro: serverTimestamp(),
      ultimaActividad: serverTimestamp()
    };

    await setDoc(doc(db, 'usuarios', user.uid), userDoc);
    const record = await loadUserRecord(user.uid, user);
    return { user, record };
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function loginWithEmail({ email, password }) {
  try {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const record = await loadUserRecord(cred.user.uid, cred.user);
    return { user: cred.user, record };
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function resetPassword(email) {
  try {
    const cleanEmail = String(email || '').trim().toLowerCase();
    await sendPasswordResetEmail(auth, cleanEmail);
    return true;
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function logout() {
  try {
    await signOut(auth);
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function updateUserProfile(uid, { nombre, perfil }) {
  try {
    const cleanName = String(nombre || 'Participante').trim();
    const cleanRole = perfil || 'Docente';
    if (auth.currentUser && auth.currentUser.uid === uid) {
      await updateProfile(auth.currentUser, { displayName: cleanName });
    }
    await setDoc(
      doc(db, 'usuarios', uid),
      {
        nombre: cleanName,
        perfil: cleanRole,
        ultimaActividad: serverTimestamp()
      },
      { merge: true }
    );
    return await loadUserRecord(uid, auth.currentUser);
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function completePiece(uid, userMeta, { pieceId, pieceCode, piezaTitulo, artifactTitle, linea, respuesta, completedCodes }) {
  try {
    const codeUpper = String(pieceCode || '').toUpperCase();
    const metrics = computeMetrics([...(completedCodes || []), codeUpper]);

    const labRef = doc(db, 'usuarios', uid, 'laboratorios', pieceId);
    await setDoc(
      labRef,
      {
        uid,
        pieceId,
        pieceCode: codeUpper,
        pieza: piezaTitulo,
        titulo: artifactTitle || piezaTitulo,
        linea: linea || 'Rol Docente',
        texto: String(respuesta || '').trim(),
        fechaISO: todayISO(),
        updatedMs: Date.now(),
        actualizadoEn: serverTimestamp()
      },
      { merge: true }
    );

    await setDoc(
      doc(db, 'usuarios', uid),
      {
        uid,
        correo: (userMeta && userMeta.email) || (auth.currentUser && auth.currentUser.email) || '',
        nombre: (userMeta && userMeta.name) || (auth.currentUser && auth.currentUser.displayName) || 'Participante',
        ...metrics,
        ultimaActividad: serverTimestamp()
      },
      { merge: true }
    );

    return await loadUserRecord(uid, auth.currentUser);
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function saveLabDraft(uid, userMeta, { herramienta, linea, borrador }) {
  try {
    const labsRef = collection(db, 'usuarios', uid, 'laboratorios');
    await addDoc(labsRef, {
      uid,
      pieceId: null,
      pieceCode: null,
      pieza: herramienta || 'Mi Laboratorio',
      titulo: herramienta || 'Mi Laboratorio',
      linea: linea || 'General',
      texto: String(borrador || '').trim(),
      fechaISO: todayISO(),
      updatedMs: Date.now(),
      actualizadoEn: serverTimestamp()
    });

    await setDoc(
      doc(db, 'usuarios', uid),
      {
        uid,
        correo: (userMeta && userMeta.email) || (auth.currentUser && auth.currentUser.email) || '',
        ultimaActividad: serverTimestamp()
      },
      { merge: true }
    );

    return await loadUserRecord(uid, auth.currentUser);
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function deleteLabDraft(uid, docId) {
  try {
    await deleteDoc(doc(db, 'usuarios', uid, 'laboratorios', docId));
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function saveInteraction({ uid, correo, nombre, tipo, asignaturaOEvento, mensaje, userPatch }) {
  try {
    await addDoc(collection(db, 'interacciones'), {
      uid: uid || null,
      correo: String(correo || '').trim().toLowerCase(),
      nombre: String(nombre || 'Participante').trim(),
      tipo: tipo || 'Interacción',
      asignaturaOEvento: asignaturaOEvento || '',
      mensaje: String(mensaje || '').trim(),
      estado: 'Registrado',
      fechaISO: todayISO(),
      creadoEn: serverTimestamp()
    });

    if (uid && userPatch) {
      await setDoc(
        doc(db, 'usuarios', uid),
        {
          ...userPatch,
          ultimaActividad: serverTimestamp()
        },
        { merge: true }
      );
    }
    return { ok: true };
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function registerPayment({
  uid,
  correo,
  nombre,
  producto,
  categoria,
  precioRegularUSD,
  precioFinalUSD,
  descuento50Off,
  metodoPago,
  referencia,
  nota
}) {
  try {
    const docRef = await addDoc(collection(db, 'pagos'), {
      uid: uid || null,
      correo: String(correo || '').trim().toLowerCase(),
      nombre: String(nombre || 'Participante').trim(),
      producto: producto || '',
      categoria: categoria || 'EpartnerLAB',
      precioRegularUSD: precioRegularUSD != null ? Number(precioRegularUSD) : null,
      precioFinalUSD: precioFinalUSD != null ? Number(precioFinalUSD) : null,
      descuento50Off: Boolean(descuento50Off),
      metodoPago: metodoPago || '',
      referencia: String(referencia || '').trim(),
      nota: String(nota || '').trim(),
      estado: 'pendiente_verificacion',
      fechaISO: todayISO(),
      creadoEn: serverTimestamp()
    });
    return { ok: true, id: docRef.id };
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

async function deleteAccountAndData(uid) {
  try {
    const labsSnap = await getDocs(collection(db, 'usuarios', uid, 'laboratorios'));
    const batch = writeBatch(db);
    labsSnap.forEach((docItem) => batch.delete(docItem.ref));
    batch.delete(doc(db, 'usuarios', uid));
    await batch.commit();

    if (auth.currentUser && auth.currentUser.uid === uid) {
      await deleteUser(auth.currentUser);
    }
    return { ok: true };
  } catch (err) {
    throw new Error(mapFirebaseError(err));
  }
}

function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

window.EpartnerFirebase = {
  app,
  auth,
  db,
  onAuthChange,
  registerWithEmail,
  loginWithEmail,
  resetPassword,
  logout,
  loadUserRecord,
  updateUserProfile,
  completePiece,
  saveLabDraft,
  deleteLabDraft,
  saveInteraction,
  registerPayment,
  deleteAccountAndData
};

window.dispatchEvent(new CustomEvent('epartner:firebase-ready'));
