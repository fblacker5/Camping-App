import SearchForm from '../components/SearchForm';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <main className="flex-1 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-forest-800 via-forest-700 to-earth-800" />

        {/* Texture overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Stars/trees decoration */}
        <div className="absolute top-0 right-0 w-1/3 h-full opacity-20 pointer-events-none">
          <svg viewBox="0 0 400 800" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <polygon points="200,50 250,150 150,150" fill="#4ade80" opacity="0.6" />
            <polygon points="200,30 260,160 140,160" fill="#4ade80" opacity="0.4" />
            <rect x="192" y="150" width="16" height="40" fill="#92400e" opacity="0.6" />
            <polygon points="320,120 360,200 280,200" fill="#4ade80" opacity="0.5" />
            <polygon points="320,100 370,210 270,210" fill="#4ade80" opacity="0.3" />
            <rect x="313" y="200" width="14" height="30" fill="#92400e" opacity="0.5" />
            <polygon points="80,180 120,260 40,260" fill="#4ade80" opacity="0.4" />
            <rect x="73" y="260" width="14" height="30" fill="#92400e" opacity="0.4" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-16">
          {/* Brand */}
          <div className="flex items-center gap-3 mb-8">
            <span className="text-4xl">⛺</span>
            <span className="text-2xl font-bold text-white tracking-tight">CampDate</span>
          </div>

          {/* Headline */}
          <div className="text-center mb-12 max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4">
              Pick your dates.
              <br />
              <span className="text-forest-300">We'll find your campsite.</span>
            </h1>
            <p className="text-lg text-forest-100 opacity-90 max-w-md mx-auto">
              Stop searching campground by campground. Tell us when you want to go — we'll show
              you every site with confirmed availability.
            </p>
          </div>

          {/* Search form */}
          <div className="w-full max-w-3xl">
            <SearchForm />
          </div>

          {/* Value props */}
          <div className="flex flex-wrap justify-center gap-6 mt-12 text-forest-200 text-sm">
            {[
              { icon: '📅', text: 'Date-first search' },
              { icon: '✅', text: 'Confirmed availability' },
              { icon: '🗺️', text: 'Map view included' },
              { icon: '🔗', text: 'Direct booking link' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2">
                <span>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-forest-950 text-forest-400 text-center py-4 text-xs">
        Powered by{' '}
        <a
          href="https://ridb.recreation.gov"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-forest-300"
        >
          Recreation.gov
        </a>{' '}
        · Map data © OpenStreetMap contributors
      </footer>
    </div>
  );
}
