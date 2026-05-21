const SplashScreen = () => {
  return (
    <div className="fixed inset-0 bg-black overflow-hidden">
      <div
        className="
          absolute
          top-[45%]
          md:top-1/2
          left-1/2
          -translate-x-1/2
          -translate-y-1/2

          flex
          items-center
          justify-center
        "
      >
        <img
          className="
    
    opacity-50
    pointer-events-none
    select-none
    md:w-210 md:h-150
    h-100
     w-[140vw] max-w-none
     animate-[fadeIn_2s_ease-out_forwards]
    
    

    
  "
          src="/x logo.png"
          alt=""
        />
        <div
          className="
        fixed inset-0
        flex items-center justify-center
        z-[999]
      "
        >
          <h1
            className="
    berserk-font
    text-red-700
    text-4xl
    md:text-7xl
    mt-4
      animate-[titleReveal_1.8s_cubic-bezier(0.22,1,0.36,1)_forwards]
    will-change-transform
    

    
  "
          >
            
            BERSERK
          </h1>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
