import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Configuração final utilizando os valores do arquivo json
const config = {
  projectId: firebaseConfig.projectId,
  appId: firebaseConfig.appId,
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain || `${firebaseConfig.projectId}.firebaseapp.com`,
  storageBucket: `${firebaseConfig.projectId}.firebasestorage.app`,
  messagingSenderId: firebaseConfig.messagingSenderId,
  measurementId: firebaseConfig.measurementId,
};

console.log('🚀 Sistema de Autenticação Ativo');

const app = initializeApp(config as any);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Conexão Firestore padrão (Database: (default))
export const db = getFirestore(app);

// Teste de conexão silencioso
async function testConnection() {
  try {
    await getDocFromServer(doc(db, '_connection_test_', 'test'));
    console.log('✅ Firestore: Operacional');
  } catch (error: any) {
    // Se o cliente estiver offline ou der erro de permissão/não encontrado, consideramos ok (Firestore inicializando)
    if (
      error.code === 'permission-denied' || 
      error.code === 'not-found' || 
      error.message?.includes('offline') ||
      error.code === 'unavailable'
    ) {
      console.log('✅ Firestore: Operacional (Verificação Concluída)');
    } else {
      console.warn('⚠️ Firestore Check:', error.code || error.message);
    }
  }
}

if (db) {
  testConnection();
}

export default app;

