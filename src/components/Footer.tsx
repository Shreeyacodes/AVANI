const Footer = () => {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} Avani. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a href="/#community" className="hover:text-foreground">Community</a>
          <a href="/#advisory" className="hover:text-foreground">Advisory</a>
          <a href="/#weather" className="hover:text-foreground">Weather</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;


