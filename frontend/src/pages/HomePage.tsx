import { FileText, Search, ArrowRight } from 'lucide-react';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const options = [
    {
      id: 'tail',
      title: 'View File Tail',
      description: 'Upload a log file and view the last N lines, similar to the tail command',
      icon: FileText,
      color: 'blue',
      path: '/tail',
      features: [
        'View last N lines of any file',
        'Real-time auto-refresh',
        'Search and filter results',
        'Download processed output'
      ]
    },
    {
      id: 'search',
      title: 'Search in Files',
      description: 'Search for specific patterns across multiple log files with advanced filtering',
      icon: Search,
      color: 'green',
      path: '/search',
      features: [
        'Search across multiple files',
        'Regular expression support',
        'Reverse chronological order',
        'Real-time results streaming'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            Log Viewer & Search
          </h1>
          <p className="text-xl text-gray-400">
            Choose your tool to analyze and explore log files
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {options.map((option) => {
            const Icon = option.icon;
            const colorClasses = {
              blue: {
                gradient: 'from-blue-600 to-blue-700',
                hover: 'hover:from-blue-700 hover:to-blue-800',
                border: 'border-blue-500/50',
                iconBg: 'bg-blue-500/20',
                iconColor: 'text-blue-400'
              },
              green: {
                gradient: 'from-green-600 to-green-700',
                hover: 'hover:from-green-700 hover:to-green-800',
                border: 'border-green-500/50',
                iconBg: 'bg-green-500/20',
                iconColor: 'text-green-400'
              }
            }[option.color];

            return (
              <div
                key={option.id}
                onClick={() => onNavigate(option.path)}
                className="group relative bg-gray-800 rounded-2xl border border-gray-700 p-8 cursor-pointer transition-all duration-300 hover:scale-105 hover:border-gray-600 hover:shadow-2xl"
              >
                {/* Icon */}
                <div className={`${colorClasses?.iconBg} w-16 h-16 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110`}>
                  <Icon className={`w-8 h-8 ${colorClasses?.iconColor}`} />
                </div>

                {/* Content */}
                <h2 className="text-2xl font-bold text-white mb-3">
                  {option.title}
                </h2>
                <p className="text-gray-400 mb-6 leading-relaxed">
                  {option.description}
                </p>

                {/* Features */}
                <ul className="space-y-2 mb-6">
                  {option.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                      <ArrowRight className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Button */}
                <button
                  className={`w-full py-3 px-6 bg-gradient-to-r ${colorClasses?.gradient} ${colorClasses?.hover} text-white font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group-hover:gap-3`}
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                {/* Glow effect on hover */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${colorClasses?.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none`}></div>
              </div>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="text-center text-gray-500 text-sm">
          <p>Built for efficient log file analysis and debugging</p>
        </div>
      </div>
    </div>
  );
}