import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Lock, 
  User, 
  Mail, 
  Eye, 
  EyeOff, 
  FileText, 
  MessageSquare, 
  Layers, 
  GitBranch, 
  Loader2 
} from "lucide-react";

// Form validation schemas
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  // If user is already authenticated, redirect to dashboard
  if (user) {
    return <Redirect to="/" />;
  }

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
    },
  });

  const onLoginSubmit = (data: LoginValues) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterValues) => {
    // Send email field as undefined if empty
    const payload = {
      username: data.username,
      password: data.password,
      email: data.email || undefined,
    };
    registerMutation.mutate(payload);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-950 text-white font-sans selection:bg-primary-500 selection:text-white">
      
      {/* Left Panel: Aesthetic & Features Showcase */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border-r border-slate-800">
        
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        {/* Top Header */}
        <div className="relative flex items-center space-x-3 z-10">
          <div className="w-10 h-10 bg-gradient-to-tr from-primary-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">ABSA</h1>
            <p className="text-xs text-slate-400 font-medium">AI-Based Study Assistant</p>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative my-auto z-10 max-w-xl">
          <h2 className="text-4xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-white via-indigo-100 to-purple-200 bg-clip-text text-transparent leading-tight">
            Elevate Your Learning with Intelligence.
          </h2>
          <p className="text-slate-400 text-lg mb-8 leading-relaxed">
            Welcome to your digital study workspace. Harness advanced AI to process files, automate notes, mapping, and study strategies.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Feature 1 */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md transition-all hover:bg-white/10 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-200 mb-1">Doc Intelligence</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Upload PDFs, word files, or images. High-accuracy OCR extracts raw text instantly.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md transition-all hover:bg-white/10 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-200 mb-1">AI Chat Assistant</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Ask questions, generate summaries, and clarify complex study topics with AI context.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md transition-all hover:bg-white/10 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-200 mb-1">Spaced Repetition</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Create structured flashcard decks and study with an optimized review timeline.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md transition-all hover:bg-white/10 hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <GitBranch className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-200 mb-1">Mind Mapping</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Visualize concepts with node-based mapping that links topics and files together.
              </p>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="relative text-xs text-slate-500 z-10 flex justify-between">
          <span>&copy; {new Date().getFullYear()} ABSA study helper.</span>
          <span>Powered by Gemini & OpenAI GPT-4o</span>
        </div>

      </div>

      {/* Right Panel: Interactive Authentication Forms */}
      <div className="flex flex-col justify-center items-center p-6 md:p-12 lg:p-24 relative bg-slate-950">
        
        {/* Background Accent glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary-500/5 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Form Container */}
        <Card className="w-full max-w-md bg-slate-900/40 border-slate-800 backdrop-blur-xl shadow-2xl rounded-3xl relative z-10 overflow-hidden">
          
          {/* Top border accent line */}
          <div className="h-1 bg-gradient-to-r from-primary-500 via-indigo-500 to-purple-500"></div>

          <CardHeader className="pt-8 pb-6 px-8 text-center">
            {/* Logo display on mobile */}
            <div className="flex justify-center mb-4 lg:hidden">
              <div className="w-12 h-12 bg-gradient-to-tr from-primary-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Brain className="w-7 h-7 text-white" />
              </div>
            </div>
            
            <CardTitle className="text-2xl font-bold tracking-tight text-white mb-2">
              {activeTab === "login" ? "Welcome Back" : "Create Account"}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {activeTab === "login" 
                ? "Enter your credentials to access your study space." 
                : "Register a username and password to get started."}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-8 pb-8">
            <Tabs 
              value={activeTab} 
              onValueChange={(val) => setActiveTab(val as "login" | "register")} 
              className="space-y-6"
            >
              <TabsList className="grid grid-cols-2 bg-slate-950 p-1 border border-slate-800 rounded-xl">
                <TabsTrigger 
                  value="login" 
                  className="rounded-lg font-semibold text-slate-400 data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all"
                >
                  Sign In
                </TabsTrigger>
                <TabsTrigger 
                  value="register" 
                  className="rounded-lg font-semibold text-slate-400 data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all"
                >
                  Register
                </TabsTrigger>
              </TabsList>

              {/* Login Tab Content */}
              <TabsContent value="login" className="space-y-4 outline-none">
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                    
                    {/* Username Field */}
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300 font-semibold text-sm">Username</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                              <Input 
                                placeholder="Enter your username" 
                                className="pl-10 bg-slate-950 border-slate-800 focus:border-primary-500 text-white placeholder-slate-600 rounded-xl"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Password Field */}
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300 font-semibold text-sm">Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                              <Input 
                                type={showPassword ? "text" : "password"} 
                                placeholder="••••••••" 
                                className="pl-10 pr-10 bg-slate-950 border-slate-800 focus:border-primary-500 text-white placeholder-slate-600 rounded-xl"
                                {...field} 
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition-colors"
                              >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Submit Button */}
                    <Button 
                      type="submit" 
                      disabled={loginMutation.isPending}
                      className="w-full bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 font-semibold text-white py-6 rounded-xl transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center space-x-2"
                    >
                      {loginMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          <span>Signing In...</span>
                        </>
                      ) : (
                        <span>Sign In</span>
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              {/* Register Tab Content */}
              <TabsContent value="register" className="space-y-4 outline-none">
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                    
                    {/* Username Field */}
                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300 font-semibold text-sm">Username</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                              <Input 
                                placeholder="Choose a username" 
                                className="pl-10 bg-slate-950 border-slate-800 focus:border-primary-500 text-white placeholder-slate-600 rounded-xl"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Email Field (Optional) */}
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center">
                            <FormLabel className="text-slate-300 font-semibold text-sm">Email Address</FormLabel>
                            <span className="text-[10px] text-slate-500 font-medium">Optional</span>
                          </div>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                              <Input 
                                type="email"
                                placeholder="you@example.com" 
                                className="pl-10 bg-slate-950 border-slate-800 focus:border-primary-500 text-white placeholder-slate-600 rounded-xl"
                                {...field} 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Password Field */}
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-300 font-semibold text-sm">Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                              <Input 
                                type={showPassword ? "text" : "password"} 
                                placeholder="Min. 6 characters" 
                                className="pl-10 pr-10 bg-slate-950 border-slate-800 focus:border-primary-500 text-white placeholder-slate-600 rounded-xl"
                                {...field} 
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition-colors"
                              >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Submit Button */}
                    <Button 
                      type="submit" 
                      disabled={registerMutation.isPending}
                      className="w-full bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 font-semibold text-white py-6 rounded-xl transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center space-x-2"
                    >
                      {registerMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <span>Register</span>
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
