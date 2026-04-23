import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, Sparkles, BookOpen, Globe, MessageSquare, AlertCircle, Github, Eye, EyeOff, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../types';
import { auth } from '../lib/firebase';

export const LoginPage: React.FC = () => {
  const { user, loginWithGoogle, loginWithGithub, loginWithEmail, registerWithEmail, loginAsGuest, resetPassword } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const isFirebaseConfigured = !!auth;

  const handleGuestLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("Iniciando acesso rápido...");
      await loginAsGuest();
      // O App.tsx deve cuidar do redirecionamento agora que setUser é chamado imediatamente no AuthContext
    } catch (err: any) {
      console.error("Erro no acesso rápido:", err);
      setError("Erro ao entrar. Tente atualizar a página.");
    } finally {
      // Pequeno delay para garantir que a UI não pisque se o redirecionamento for rápido
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const translateError = (error: any): string => {
    const code = error?.code || 'unknown';
    const message = error?.message || '';
    
    if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
      return "E-mail ou senha incorretos, ou sua conta não existe NESTE aplicativo. ⚓ Se você usava a versão antiga, clique em 'CRIAR CONTA' para este novo link.";
    }
    
    if (code === 'auth/operation-not-allowed') {
      if (message.includes('GitHub')) return "O login via GitHub não está ativado no Console Firebase deste projeto.";
      if (message.includes('Google')) return "O login via Google não está ativado no Console Firebase deste projeto.";
      return "Este método de login não está ativado nas configurações do Firebase.";
    }
    
    if (code === 'auth/email-already-in-use') {
      return "Este e-mail já possui uma conta cadastrada. Use o modo 'Entrar' ou recupere sua senha se a esqueceu.";
    }
    
    if (code === 'auth/network-request-failed') {
      return "Erro de conexão (auth/network-request-failed). Possíveis causas: 1. Bloqueador de anúncios (AdBlock) ativo. 2. Cookies de terceiros desativados. 3. VPN ativa. Tente usar uma Aba Incógnita ou desativar extensões de bloqueio.";
    }
    
    if (code === 'auth/weak-password') {
      return "A senha escolhida é muito curta. Use pelo menos 6 caracteres.";
    }
    
    if (code === 'auth/popup-blocked') {
      return "O navegador bloqueou o pop-up de login. Por favor, autorize pop-ups para este site.";
    }

    if (message.includes('400') || message.includes('redirect_uri_mismatch') || code.includes('argument-error')) {
      return `Erro 400: Este domínio (${window.location.hostname}) não está autorizado no seu Console Firebase. Adicione-o em Authentication > Settings > Authorized Domains.`;
    }

    return message || `Erro inesperado (${code})`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password || (isRegistering && !name)) return;
    setIsLoading(true);
    setError(null);
    try {
      if (isRegistering) {
        await registerWithEmail(cleanEmail, password, name);
      } else {
        console.log(`Tentando login com: [${cleanEmail}]`); 
        await loginWithEmail(cleanEmail, password);
      }
    } catch (error: any) {
      const isAlreadyInUse = error.code === 'auth/email-already-in-use';
      
      if (isAlreadyInUse && isRegistering) {
        setIsRegistering(false);
        setError("Este e-mail já possui uma conta. Mudamos para o modo 'Entrar' para você. Basta digitar sua senha.");
        return;
      }

      console.error(isRegistering ? "Erro no cadastro:" : "Erro no login:", error);
      setError(translateError(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') return;
      setError(translateError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGithubLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await loginWithGithub();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') return;
      setError(translateError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#fcfaf7] dark:bg-[#030303] transition-colors duration-700">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full blur-[160px] opacity-20 bg-emerald-100 dark:bg-emerald-900/40" />
        <div className="absolute top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full blur-[160px] opacity-10 bg-blue-50 dark:bg-blue-900/30" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-stone-100 dark:border-zinc-800 relative z-10"
      >
        {/* Diagnostic Status Bar */}
        <div className="mb-6 flex justify-between items-center px-4 py-2 bg-stone-50 dark:bg-zinc-800/50 rounded-xl border border-stone-100 dark:border-zinc-800">
           <div className="flex items-center gap-2">
             <div className={cn("w-2 h-2 rounded-full", isFirebaseConfigured ? "bg-emerald-500 animate-pulse" : "bg-red-500")} />
             <span className="text-[9px] font-bold uppercase tracking-widest text-stone-400">Firebase Status</span>
           </div>
           <span className="text-[9px] font-mono text-stone-300">{isFirebaseConfigured ? 'CONNECTED' : 'DISCONNECTED'}</span>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-3">
            <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-amber-800 dark:text-amber-400 leading-relaxed">
              <p className="font-bold mb-1">Firebase não configurado</p>
              <p>O login e a sincronização não funcionarão até que você adicione as chaves no menu <strong>Settings &gt; Environment Variables</strong>.</p>
            </div>
          </div>
        )}

        <div className="text-center space-y-4 mb-10">
          <div className="flex items-center justify-center gap-4 mb-6">
            <img 
              src="https://i.postimg.cc/3N279HyV/1000105226-removebg-preview.png" 
              alt="Logo" 
              className="w-10 h-10 object-contain"
              referrerPolicy="no-referrer"
            />
            <h1 className="text-3xl font-display font-bold tracking-tight">Imersão Bíblica IA</h1>
          </div>
          <p className="text-stone-500 dark:text-zinc-400 text-sm">
            {isRegistering ? 'Crie sua conta para começar sua jornada.' : 'Sua jornada única no estudo da Palavra começa aqui.'}
          </p>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 ml-2">Seu Nome</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="⚓ Como quer ser chamado?"
                    className="w-full pl-12 pr-4 py-4 bg-stone-50 dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-400 ml-2">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="⚓ seu@email.com"
                  className="w-full pl-12 pr-4 py-4 bg-stone-50 dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-400 ml-2">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-stone-50 dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-emerald-500 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 bg-emerald-600 text-white rounded-2xl flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-600/20 disabled:opacity-50 mt-4"
            >
              {isLoading ? <Sparkles className="animate-spin" size={20} /> : <Sparkles size={20} />}
              {isRegistering ? 'Criar Conta' : 'Iniciar Jornada'}
            </button>

            {!isRegistering && (
              <button 
                type="button"
                onClick={async () => {
                  if (!email) {
                    setError("Digite seu e-mail acima primeiro para recuperar a senha.");
                    return;
                  }
                  setIsLoading(true);
                  try {
                    await resetPassword(email);
                    setSuccessMessage("Link de recuperação enviado para o seu e-mail! Verifique sua caixa de entrada.");
                    setError(null);
                  } catch (err: any) {
                    setError("Erro ao enviar e-mail de recuperação. Verifique o e-mail digitado.");
                  } finally {
                    setIsLoading(false);
                  }
                }}
                className="w-full py-2 text-stone-400 text-[10px] hover:text-emerald-600 transition-colors uppercase tracking-widest font-bold"
              >
                Esqueci minha senha
              </button>
            )}

            <button 
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="w-full py-2 text-stone-400 text-sm hover:text-emerald-600 transition-colors"
            >
              {isRegistering ? 'Já tem uma conta? Entre aqui' : 'Não tem uma conta? Cadastre-se'}
            </button>
          </form>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-100 dark:border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-zinc-900 px-4 text-stone-400">Ou continue com</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={async () => {
                  console.log("Iniciando login Google...");
                  await handleGoogleLogin();
                }}
                disabled={isLoading}
                className="w-full py-4 px-6 bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 rounded-2xl flex items-center justify-center gap-3 hover:bg-stone-50 dark:hover:bg-zinc-700 transition-all font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin text-stone-400" size={20} />
                ) : (
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" referrerPolicy="no-referrer" />
                )}
                Entrar com Google
              </button>

              <p className="text-[9px] text-center text-stone-400 px-4">
                <strong>Dica:</strong> Se o login falhar, desative o <strong>AdBlock</strong> ou tente em uma <strong>Aba Incógnita</strong>.
              </p>

              <button 
                onClick={handleGithubLogin}
                className="w-full py-4 px-6 bg-zinc-900 dark:bg-zinc-700 text-white border border-transparent rounded-2xl flex items-center justify-center gap-3 hover:bg-zinc-800 dark:hover:bg-zinc-600 transition-all font-bold shadow-sm"
              >
                <Github size={20} />
                Entrar com GitHub
              </button>
            </div>
            
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
              <p className="text-[10px] text-blue-800 dark:text-blue-300 leading-tight">
                <strong>💡 Problemas com Google/GitHub?</strong> Se nada acontecer ao clicar, verifique se o seu navegador está bloqueando "Janelas Pop-up" ou tente abrir o link em uma <strong>Aba Incógnita</strong>.
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={async () => {
              setIsLoading(true);
              try {
                await loginAsGuest();
              } catch (err: any) {
                setError("O login anônimo não está ativado no seu Console Firebase (Authentication > Sign-in method).");
              } finally {
                setIsLoading(false);
              }
            }}
            className="w-full py-4 text-emerald-600 dark:text-emerald-400 text-sm font-bold border border-emerald-100 dark:border-emerald-900/30 rounded-2xl hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all"
          >
            Entrar como Convidado (Modo de Teste)
          </button>

          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl text-[11px] text-emerald-700 dark:text-emerald-400 flex items-start gap-3"
            >
              <Sparkles className="flex-shrink-0 mt-0.5" size={16} />
              <div>
                <p className="font-bold mb-1">Sucesso!</p>
                <p>{successMessage}</p>
                <button 
                  onClick={() => setSuccessMessage(null)}
                  className="mt-2 text-emerald-600 font-bold hover:underline"
                >
                  Fechar aviso
                </button>
              </div>
            </motion.div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl text-[11px] text-red-600 dark:text-red-400 space-y-2">
              <p className="font-bold flex items-center gap-2">
                <AlertCircle size={14} /> Ops! Algo deu errado
              </p>
              <p className="font-medium">{error}</p>
              <p className="text-[9px] opacity-50 font-mono mt-1">Código técnico: {error.split(' (')[1]?.replace(')', '') || 'unknown_error'}</p>
              
              {error.includes('auth/network-request-failed') ? (
                <div className="mt-2 space-y-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 rounded-xl">
                  <p className="font-bold text-amber-700 dark:text-amber-400 text-[10px]">Dica para Erro de Rede:</p>
                  <ul className="list-disc pl-4 space-y-1 text-[9px] text-amber-800 dark:text-amber-300">
                    <li>Verifique se você tem algum **AdBlocker** ou **VPN** ativo e desative-os.</li>
                    <li>Tente abrir o aplicativo em uma **Aba Incógnita**.</li>
                    <li>Este erro ocorre quando o seu navegador não consegue alcançar os servidores do Google.</li>
                  </ul>
                </div>
              ) : error.includes('Site não encontrado') || error.includes('indisponível') || error.includes('redirect_uri_mismatch') || error.includes('400') ? (
                <div className="mt-2 space-y-2">
                  <p className="font-bold text-red-700">Guia para Corrigir o Erro 400:</p>
                  <p className="text-[10px] leading-tight">Este erro ocorre porque o Google não autorizou este endereço novo. Para resolver definitivamente:</p>
                  <ul className="list-decimal pl-4 space-y-1 text-[10px]">
                    <li>Acesse seu <strong>Console Firebase</strong> &gt; Authentication &gt; Settings.</li>
                    <li>Vá em <strong>Authorized Domains</strong>.</li>
                    <li>Adicione este domínio: <code className="bg-red-100 p-1 rounded font-mono break-all">{window.location.hostname}</code></li>
                    <li>Aguarde 1 minuto e tente o login novamente.</li>
                  </ul>
                </div>
              ) : error.includes('auth/invalid-credential') || error.includes('incorrectos') || error.includes('auth/user-not-found') ? (
                <div className="mt-2 space-y-3">
                  <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl border border-red-200 text-red-800 dark:text-red-300">
                    <p className="font-bold text-[12px]">⚠️ Usuário não encontrado ou Senha incorreta</p>
                    <div className="text-[10px] mt-1 space-y-1 leading-relaxed">
                      <p><strong>IMPORTANTE:</strong> Como este app é uma **nova cópia (remix)**, as contas criadas na versão antiga não funcionam aqui automaticamente.</p>
                      <p>Se você nunca se cadastrou neste link específico, clique em <strong>Criar Conta</strong> abaixo.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button 
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      onClick={() => {
                        setIsRegistering(true);
                        setError(null);
                      }}
                      className="py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all flex flex-col items-center justify-center gap-1 shadow-lg border-2 border-emerald-400"
                    >
                      <User size={16} />
                      <span className="text-[10px]">CRIAR CONTA</span>
                    </motion.button>
                    
                    <button 
                      onClick={async () => {
                        if (!email) {
                          setError("Digite seu e-mail acima primeiro.");
                          return;
                        }
                        setIsLoading(true);
                        try {
                          await resetPassword(email);
                          setSuccessMessage("Link de recuperação enviado para " + email);
                          setError(null);
                        } catch (e) {
                          setError("Erro ao enviar recuperação. Verifique o e-mail.");
                        } finally {
                          setIsLoading(false);
                        }
                      }}
                      className="py-3 bg-white dark:bg-zinc-800 text-stone-600 dark:text-zinc-300 rounded-xl font-bold border border-stone-200 shadow-sm flex flex-col items-center justify-center gap-1"
                    >
                      <RefreshCw size={16} />
                      <span className="text-[10px]">RECUPERAR</span>
                    </button>
                  </div>

                  <div className="p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 flex flex-col gap-2">
                    <button 
                      onClick={handleGuestLogin}
                      disabled={isLoading}
                      className="w-full py-3 bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 rounded-xl font-bold hover:bg-stone-50 transition-all flex items-center justify-center gap-2 border border-emerald-200 shadow-sm"
                    >
                      {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                      Entrar sem Senha (Modo Rápido)
                    </button>
                    <p className="text-[9px] text-center text-emerald-600/70">Use esta opção se estiver com pressa!</p>
                  </div>
                </div>
              ) : error.includes('email-already-in-use') || error.includes('cadastrado') ? (
                <div className="mt-2 space-y-2">
                   <p className="text-[10px] leading-tight opacity-80">Este e-mail já possui uma conta. Use o botão abaixo para entrar.</p>
                  <button 
                    onClick={() => {
                      setIsRegistering(false);
                      setError(null);
                    }}
                    className="w-full py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors"
                  >
                    Trocar para "Entrar" agora
                  </button>
                </div>
              ) : null}
              
              <button 
                onClick={() => window.location.reload()}
                className="w-full mt-4 py-3 bg-stone-100 dark:bg-zinc-800 rounded-2xl font-bold hover:bg-stone-200 transition-colors text-stone-600 dark:text-zinc-400 text-xs border border-stone-200 dark:border-zinc-700"
                type="button"
              >
                Atualizar Página / Recarregar
              </button>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-[10px] text-stone-400 dark:text-zinc-500 uppercase tracking-widest mb-1">
              Autenticação Segura
            </p>
            <p className="text-[9px] text-stone-300 dark:text-zinc-600 leading-tight">
              O domínio <span className="font-mono">gen-lang-client...</span> é o servidor oficial de segurança do Google para este aplicativo.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-stone-100 dark:border-zinc-800">
          <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-4 text-center">Dificuldades para entrar?</p>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100/50 dark:border-blue-900/20">
              <h4 className="text-[11px] font-bold text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-2">
                <Globe size={14} /> Como abrir Aba Incógnita
              </h4>
              <p className="text-[10px] text-blue-800/70 dark:text-blue-300/70 leading-relaxed">
                No Chrome (Android ou iOS): <br/>
                1. Toque nos <strong>três pontinhos (⋮)</strong> no canto superior. <br/>
                2. Escolha <strong>"Nova guia anônima"</strong>. <br/>
                3. Cole o link do app lá e tente o login.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center gap-2 text-stone-400">
            <Globe size={18} />
            <span className="text-[10px] uppercase font-bold">Wiki</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-stone-400">
            <Sparkles size={18} />
            <span className="text-[10px] uppercase font-bold">IA</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-stone-400">
            <MessageSquare size={18} />
            <span className="text-[10px] uppercase font-bold">Fórum</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

