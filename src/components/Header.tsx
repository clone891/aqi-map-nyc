import { Satellite, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Satellite as SatelliteIcon } from "lucide-react";

const Header = () => {
  const navItems = [
    { label: "Home", href: "#home", active: true },
    { label: "Live Map", href: "#map" },
    { label: "Forecast", href: "#forecast" },
    { label: "Alerts", href: "#alerts" },
    { label: "About", href: "#about" },
    { label: "Profile", href: "#profile" }
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-nasa-dark/95 backdrop-blur supports-[backdrop-filter]:bg-nasa-dark/95">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <SatelliteIcon className="h-8 w-8 text-nasa-blue" />
              <div>
                <h1 className="text-xl font-bold text-white">CleanAir Forecast</h1>
                <p className="text-xs text-nasa-light-blue">Powered by NASA TEMPO</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex flex-wrap items-center justify-end gap-2">
            {navItems.map((item) => (
              <Button
                key={item.label}
                asChild
                size="sm"
                variant="ghost"
                className={`text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-nasa-blue text-white hover:bg-nasa-blue/90"
                    : "text-white/80 hover:text-white"
                }`}
              >
                <a href={item.href}>{item.label}</a>
              </Button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
