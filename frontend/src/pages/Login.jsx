import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { errMsg } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try { await login(email, password); nav("/home"); }
    catch (e2) { setErr(errMsg(e2)); }
    finally { setBusy(false); }
  };
  const demo = () => { setEmail("aarav.reddy@aldenwood.edu"); setPassword("Demo123!"); };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between ald-navy text-white p-12 relative overflow-hidden"
        style={{ backgroundImage: "linear-gradient(hsla(213,66%,12%,0.86), hsla(213,66%,14%,0.92)), url('https://images.unsplash.com/photo-1591123120675-6f7f1aae0e5b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200')", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="flex items-center gap-2"><GraduationCap className="h-8 w-8 text-accent" /><span className="font-serif-hero text-2xl">Aldenwood University</span></div>
        <div>
          <h1 className="font-serif-hero text-5xl leading-tight mb-4">Your gateway to<br />campus life.</h1>
          <p className="text-white/75 max-w-md">Courses, registration, mail, finances, international services and more — one clean portal for every part of your Aldenwood journey.</p>
        </div>
        <p className="text-xs text-white/50">Lumen et Labor · Founded 1887 · Riverton, Ohio</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 text-primary"><GraduationCap className="h-7 w-7 text-accent" /><span className="font-serif-hero text-xl">Aldenwood University</span></div>
          <h2 className="text-2xl font-bold text-primary">Sign in</h2>
          <p className="text-muted-foreground text-sm mt-1 mb-6">Access your student portal.</p>

          <div className="mb-5 rounded-lg border border-accent/40 bg-accent/10 p-3 text-xs">
            <p className="font-semibold text-primary mb-0.5">Demo student login</p>
            <p className="text-muted-foreground">aarav.reddy@aldenwood.edu · Demo123!</p>
            <button onClick={demo} className="mt-1.5 text-primary font-semibold underline" data-testid="fill-demo-btn">Fill demo credentials</button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div><Label htmlFor="email">University email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required data-testid="login-email" className="mt-1.5" /></div>
            <div><Label htmlFor="password">Password</Label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required data-testid="login-password" className="mt-1.5" /></div>
            {err && <p className="text-sm text-destructive" data-testid="login-error">{err}</p>}
            <Button type="submit" disabled={busy} className="w-full ald-navy text-white" data-testid="login-submit">{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Sign In</Button>
          </form>
          <button onClick={() => toast.info("A reset link has been logged (demo mode).")} className="mt-4 text-xs text-muted-foreground hover:text-primary" data-testid="forgot-link">Forgot your password?</button>
        </div>
      </div>
    </div>
  );
}
