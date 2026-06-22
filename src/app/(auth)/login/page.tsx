import { login, signup } from './actions'

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 text-white p-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-zinc-900 rounded-lg shadow-xl border border-zinc-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">CineVerse</h1>
          <p className="mt-2 text-sm text-zinc-400">Sign in to your account or create a new one.</p>
        </div>
        
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300" htmlFor="email">Email</label>
            <input 
              id="email" 
              name="email" 
              type="email" 
              required 
              className="mt-1 block w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300" htmlFor="password">Password</label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              required 
              className="mt-1 block w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300" htmlFor="full_name">Full Name (for signup)</label>
            <input 
              id="full_name" 
              name="full_name" 
              type="text" 
              className="mt-1 block w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            />
          </div>
          
          <div className="flex space-x-4 pt-4">
            <button 
              formAction={login}
              className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-zinc-900"
            >
              Sign In
            </button>
            <button 
              formAction={signup}
              className="flex-1 py-2 px-4 border border-zinc-600 rounded-md shadow-sm text-sm font-medium text-zinc-300 bg-transparent hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-zinc-900"
            >
              Sign Up
            </button>
          </div>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-xs text-zinc-500">
            Or continue with Google, Apple, or Phone OTP (Coming Soon)
          </p>
        </div>
      </div>
    </div>
  )
}