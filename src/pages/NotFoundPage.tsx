import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, GitCommit } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] text-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-6"
      >
        {/* 404 visual */}
        <div className="relative">
          <div className="text-[120px] font-black text-[#21262d] leading-none select-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <GitCommit size={48} className="text-[#58a6ff] opacity-60" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#e6edf3] mb-2">Page Not Found</h1>
          <p className="text-sm text-[#7d8590] max-w-sm">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <Link
          to="/explorer"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#58a6ff] hover:bg-[#79b8ff] text-white font-medium text-sm transition-colors shadow-lg shadow-blue-500/20"
        >
          <Home size={14} />
          Back to Explorer
        </Link>
      </motion.div>
    </div>
  );
}
