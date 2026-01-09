import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Logo } from '@/components/Logo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

type AuthStep = 'credentials' | 'otp';

const AuthPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authStep, setAuthStep] = useState<AuthStep>('credentials');

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          navigate('/');
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        navigate('/');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: "שגיאה",
        description: "אנא הזן כתובת מייל",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });

      if (error) {
        throw error;
      }

      toast({
        title: "הוראות נשלחו!",
        description: "בדוק את תיבת המייל שלך להוראות לאיפוס הסיסמה",
      });
      setIsForgotPassword(false);
    } catch (error: any) {
      console.error('Reset password error:', error);
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה. אנא נסה שוב.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "שגיאה",
        description: "אנא מלא את כל השדות",
        variant: "destructive",
      });
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      toast({
        title: "שגיאה",
        description: "הסיסמאות אינן תואמות",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "שגיאה",
        description: "הסיסמה חייבת להכיל לפחות 6 תווים",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        // For signup, first create the user with signUp
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          if (signUpError.message.includes('already registered')) {
            toast({
              title: "משתמש קיים",
              description: "כתובת המייל הזו כבר רשומה במערכת. נסה להתחבר.",
              variant: "destructive",
            });
            return;
          } else {
            throw signUpError;
          }
        }

        // Send OTP for email verification
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: false,
          },
        });

        if (otpError) {
          throw otpError;
        }

        toast({
          title: "קוד אימות נשלח!",
          description: "בדוק את תיבת המייל שלך והזן את הקוד בן 6 הספרות",
        });
        setAuthStep('otp');
      } else {
        // For login, verify password first
        const { error: passwordError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (passwordError) {
          if (passwordError.message.includes('Invalid login credentials')) {
            toast({
              title: "שגיאת התחברות",
              description: "כתובת מייל או סיסמה שגויים",
              variant: "destructive",
            });
            return;
          } else if (passwordError.message.includes('Email not confirmed')) {
            // Email not confirmed - send OTP
            const { error: otpError } = await supabase.auth.signInWithOtp({
              email,
              options: {
                shouldCreateUser: false,
              },
            });

            if (otpError) {
              throw otpError;
            }

            toast({
              title: "קוד אימות נשלח!",
              description: "בדוק את תיבת המייל שלך והזן את הקוד בן 6 הספרות",
            });
            setAuthStep('otp');
            return;
          } else {
            throw passwordError;
          }
        }
        
        // Password correct and email confirmed - user is logged in
        // The onAuthStateChange will handle navigation
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה. אנא נסה שוב.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otpCode.length !== 6) {
      toast({
        title: "שגיאה",
        description: "אנא הזן קוד בן 6 ספרות",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otpCode,
        type: 'email',
      });

      if (error) {
        if (error.message.includes('Token has expired') || error.message.includes('expired')) {
          toast({
            title: "הקוד פג תוקף",
            description: "אנא בקש קוד חדש",
            variant: "destructive",
          });
        } else if (error.message.includes('Invalid') || error.message.includes('invalid')) {
          toast({
            title: "קוד שגוי",
            description: "הקוד שהזנת אינו נכון. אנא נסה שוב.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "אימות הצליח!",
        description: "ברוך הבא למערכת",
      });
      // Navigation will be handled by onAuthStateChange
    } catch (error: any) {
      console.error('OTP verification error:', error);
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה באימות. אנא נסה שוב.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
        },
      });

      if (error) {
        throw error;
      }

      toast({
        title: "קוד חדש נשלח!",
        description: "בדוק את תיבת המייל שלך",
      });
    } catch (error: any) {
      console.error('Resend OTP error:', error);
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה. אנא נסה שוב.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToCredentials = () => {
    setAuthStep('credentials');
    setOtpCode('');
  };

  const renderOtpStep = () => (
    <form onSubmit={handleVerifyOtp} className="space-y-6">
      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground">
          שלחנו קוד אימות בן 6 ספרות לכתובת:
        </p>
        <p className="font-medium text-foreground" dir="ltr">{email}</p>
      </div>

      <div className="flex justify-center">
        <InputOTP 
          value={otpCode} 
          onChange={setOtpCode}
          maxLength={6}
        >
          <InputOTPGroup className="gap-2" dir="ltr">
            <InputOTPSlot index={0} className="w-12 h-14 text-xl" />
            <InputOTPSlot index={1} className="w-12 h-14 text-xl" />
            <InputOTPSlot index={2} className="w-12 h-14 text-xl" />
            <InputOTPSlot index={3} className="w-12 h-14 text-xl" />
            <InputOTPSlot index={4} className="w-12 h-14 text-xl" />
            <InputOTPSlot index={5} className="w-12 h-14 text-xl" />
          </InputOTPGroup>
        </InputOTP>
      </div>

      <Button 
        type="submit" 
        variant="gold" 
        className="w-full" 
        disabled={isLoading || otpCode.length !== 6}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            אמת קוד
            <ArrowRight className="w-4 h-4 mr-2" />
          </>
        )}
      </Button>

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleResendOtp}
          disabled={isLoading}
          className="text-sm text-gold hover:text-gold/80 transition-colors disabled:opacity-50"
        >
          לא קיבלת קוד? שלח שוב
        </button>
        
        <button
          type="button"
          onClick={handleBackToCredentials}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-3 h-3" />
          חזרה להזנת פרטים
        </button>
      </div>
    </form>
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
      {/* Background elements */}
      <div className="absolute inset-0 bg-pattern opacity-50" />
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-gold/10 to-transparent rounded-full blur-3xl -translate-y-1/2 -translate-x-1/3" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-gradient-to-tr from-primary/5 to-transparent rounded-full blur-3xl translate-y-1/2 translate-x-1/3" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
        </div>

        <Card variant="elevated">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-serif">
              {authStep === 'otp' 
                ? 'אימות מייל' 
                : isForgotPassword 
                  ? 'איפוס סיסמה' 
                  : isSignUp 
                    ? 'הרשמה' 
                    : 'התחברות'}
            </CardTitle>
            <CardDescription>
              {authStep === 'otp'
                ? 'הזן את קוד האימות שנשלח למייל שלך'
                : isForgotPassword 
                  ? 'הזן את כתובת המייל שלך לאיפוס הסיסמה'
                  : isSignUp 
                    ? 'צור חשבון חדש כדי להתחיל את המסע' 
                    : 'התחבר לחשבון שלך'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {authStep === 'otp' ? (
              renderOtpStep()
            ) : isForgotPassword ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">כתובת מייל</Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="example@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pr-10"
                      dir="ltr"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  variant="gold" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      שלח הוראות לאיפוס
                      <ArrowRight className="w-4 h-4 mr-2" />
                    </>
                  )}
                </Button>

                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setIsForgotPassword(false)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    חזרה להתחברות
                  </button>
                </div>
              </form>
            ) : (
              <>
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">כתובת מייל</Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="example@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pr-10"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">סיסמה</Label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pr-10"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  {isSignUp && (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">אימות סיסמה</Label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="confirmPassword"
                          type="password"
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pr-10"
                          dir="ltr"
                        />
                      </div>
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    variant="gold" 
                    className="w-full" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        {isSignUp ? 'הרשם' : 'התחבר'}
                        <ArrowRight className="w-4 h-4 mr-2" />
                      </>
                    )}
                  </Button>
                </form>

                {!isSignUp && (
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-sm text-gold hover:text-gold/80 transition-colors"
                    >
                      שכחת סיסמה?
                    </button>
                  </div>
                )}

                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {isSignUp 
                      ? 'יש לך כבר חשבון? התחבר' 
                      : 'אין לך חשבון? הרשם עכשיו'}
                  </button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link to="/" className="hover:text-foreground transition-colors">
            חזרה לדף הבית
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
