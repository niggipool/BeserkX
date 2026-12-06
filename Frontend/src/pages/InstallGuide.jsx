import { useTheme } from "../context/ThemeContext";

const InstallGuide = () => {
  const { isBerserkX } = useTheme();
  const userAgent = navigator.userAgent.toLowerCase();

  const isIOS = /iphone|ipad|ipod/.test(userAgent) && !window.MSStream;
  const isAndroid = /android/.test(userAgent);

  return (
    <div
      className="
        relative
        min-h-screen
        bg-black
        text-[#d4c8c8]
        flex
        items-center
        justify-center
        overflow-hidden
        px-6
      "
    >
      {/* RED GLOW */}
      <div className="absolute top-1/2 left-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-900/10 blur-3xl"></div>

      {/* CARD */}
      <div
        className="
          relative
          z-10
          bg-[#0b0b0f]/95
          border border-red-900/30
          rounded-3xl
          px-4
          py-8
          max-w-md
          w-full
          shadow-[0_0_40px_rgba(120,0,0,0.18)]
          backdrop-blur-sm
        "
      >
        {/* LOGO */}
        <div className="flex flex-col items-center">
          <h1 className="berserk-font text-red-700 text-4xl tracking-wide">
            BERSERK X
          </h1>

          <p className="text-gray-500 mt-3 text-sm tracking-[0.3em] uppercase">
            {isBerserkX ? "The Struggle Continues" : "Your workouts, wherever you go"}
          </p>
        </div>

        {/* DIVIDER */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-red-900/40 to-transparent my-8"></div>

        {/* CONTENT */}
        {isIOS ? (
          <div className="space-y-5">
            <h2 className="text-red-700 text-xl uppercase tracking-wide ml-1">
              Install on iPhone
            </h2>

            <div className="space-y-3">
              <div className="bg-black/30 border border-red-900/20 rounded-xl p-4">
                <span className="text-red-700 mr-2">01</span>
                Open this website in Safari
              </div>

              <div className="bg-black/30 border border-red-900/20 rounded-xl p-4">
                <span className="text-red-700 mr-2">02</span>
                Tap the Share button ↑
              </div>

              <div className="bg-black/30 border border-red-900/20 rounded-xl p-4">
                <span className="text-red-700 mr-2">03</span>
                Select
                <span className="text-red-600 ml-1">Add to Home Screen</span>
              </div>
            </div>
          </div>
        ) : isAndroid ? (
          <div className="space-y-5">
            <h2 className="text-red-700 text-xl uppercase tracking-wide">
              Install on Android
            </h2>

            <div className="space-y-3">
              <div className="bg-black/30 border border-red-900/20 rounded-xl p-4">
                <span className="text-red-700 mr-2">01</span>
                Open the Chrome menu ⋮
              </div>

              <div className="bg-black/30 border border-red-900/20 rounded-xl p-4">
                <span className="text-red-700 mr-2">02</span>
                Tap
                <span className="text-red-600 ml-1">Add to Home Screen</span>
              </div>

              <div className="bg-black/30 border border-red-900/20 rounded-xl p-4">
                <span className="text-red-700 mr-2">03</span>
                Launch Berserk X from your home screen
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <h2 className="text-red-700 text-xl uppercase tracking-wide">
              Mobile Required
            </h2>

            <div className="bg-black/30 border border-red-900/20 rounded-xl p-5">
              Open this website on your phone to install Berserk X.
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-600 italic tracking-wide">
            {isBerserkX ? "Carry the Brand onto your device." : "Add the app to your home screen for quick access."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default InstallGuide;
