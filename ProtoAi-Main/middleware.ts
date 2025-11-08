import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import arcjet, { detectBot, fixedWindow, shield } from "@arcjet/next";
import { NextResponse, type NextRequest } from "next/server";

function createRateLimitOverlay() {
  return `
    <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Rate Limited - Dionysus</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: white;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.92);
      backdrop-filter: blur(18px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
      z-index: 999999;
      animation: fadeIn 0.4s ease-out forwards;
      overflow-y: auto;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.96);}
      to { opacity: 1; transform: scale(1);}
    }
    .card {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.13);
      border-radius: 18px;
      padding: 2.5rem 2rem;
      max-width: 420px;
      width: 100%;
      text-align: center;
      backdrop-filter: blur(22px);
      box-shadow: 0 16px 40px rgba(0,0,0,0.45);
      margin: auto;
      min-height: fit-content;
      max-height: 90vh;
      overflow-y: auto;
      animation: slideUp 0.45s ease-out;
    }
    @keyframes slideUp {
      from { transform: translateY(24px); opacity: 0;}
      to { transform: translateY(0); opacity: 1;}
    }
    .icon {
      font-size: 3.1rem;
      margin-bottom: 1.1rem;
      color: #fbbf24;
      text-shadow: 0 0 12px rgba(251,191,36,0.45);
      animation: bounce 1.4s infinite;
    }
    @keyframes bounce {
      0%, 20%, 50%, 80%, 100% { transform: translateY(0);}
      40% { transform: translateY(-12px);}
      60% { transform: translateY(-5px);}
    }
    .title {
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 0.7rem;
      background: linear-gradient(45deg, #facc15, #f97316);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .message {
      font-size: 1.08rem;
      margin-bottom: 1.7rem;
      opacity: 0.93;
      line-height: 1.6;
      color: #e2e8f0;
    }
    .timer {
      background: rgba(0,0,0,0.32);
      border-radius: 12px;
      padding: 1.1rem 1rem;
      margin: 1.4rem 0 1.8rem 0;
      font-size: 1.01rem;
      font-weight: 500;
      border: 1px solid rgba(251,191,36,0.23);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.3rem;
    }
    .countdown {
      font-size: 2rem;
      color: #facc15;
      font-weight: 700;
      text-shadow: 0 0 8px rgba(251,191,36,0.5);
      letter-spacing: 1px;
      margin-top: 0.2rem;
    }
    .actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      align-items: center;
      margin-top: 1.2rem;
      flex-wrap: wrap;
    }
    .retry-btn {
      border: none;
      color: white;
      padding: 0.85rem 1.5rem;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.22s ease;
      background: linear-gradient(45deg, #3b82f6, #6366f1);
      box-shadow: 0 6px 18px rgba(59,130,246,0.28);
    }
    .retry-btn:hover {
      transform: translateY(-2px) scale(1.03);
      box-shadow: 0 10px 24px rgba(59,130,246,0.38);
    }
    .support {
      margin-top: 1.7rem;
      font-size: 0.97rem;
      background: rgba(37,99,235,0.13);
      border-radius: 10px;
      padding: 1rem;
      border: 1px solid rgba(37,99,235,0.18);
    }
    .support a {
      color: #60a5fa;
      text-decoration: none;
      font-weight: 600;
    }
    .support a:hover { text-decoration: underline; }
    @media (max-width: 600px) {
      .card { padding: 1.5rem 0.7rem; }
      .title { font-size: 1.4rem;}
      .message { font-size: 0.97rem;}
      .countdown { font-size: 1.3rem;}
    }
  </style>
</head>
<body>
  <div class="overlay">
    <div class="card">
      <div class="icon">⏰</div>
      <h1 class="title">Rate Limited</h1>
      <p class="message">You're making requests too quickly.<br>Please slow down to continue.</p>
      <div class="timer">
        <span>Please wait:</span>
        <span class="countdown" id="countdown">60</span> seconds
      </div>
      <div class="actions">
        <button class="retry-btn" onclick="window.location.reload()">🔄 Try Again</button>
      </div>
      <div class="support">
        <strong>Need Help?</strong>
        <br>
        Contact support: <a href="mailto:sakshamgoel1107@gmail.com">sakshamgoel1107@gmail.com</a>
      </div>
    </div>
  </div>
  <script>
    let timeLeft = 60;
    const countdown = document.getElementById('countdown');
    const timer = setInterval(() => {
      timeLeft--;
      countdown.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timer);
        window.location.reload();
      }
    }, 1000);
  </script>
</body>
</html>
  `;
}

export default clerkMiddleware(async (auth, request: NextRequest) => {
  const isPublicRoute = createRouteMatcher([
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/",
    "/docs(.*)",
    "/privacy(.*)",
    "/terms(.*)",
    "/support",
    "/about(.*)",
    "/cookie-policy(.*)",
    "/pricing(.*)",
  ]);

  const aj = arcjet({
    key: process.env.ARCJET_KEY!,
    rules: [
      shield({ mode: "LIVE" }),
      detectBot({
        mode: "LIVE",
        allow: ["CATEGORY:SEARCH_ENGINE", "CATEGORY:PREVIEW"],
      }),
      fixedWindow({
        mode: "LIVE",
        window: "60s",
        max: 80,
      }),
    ],
  });
  let decision;
  try {
    // protect may throw if ArcJet is unreachable; catch to avoid crashing middleware
    decision = await aj.protect(request);
  } catch (e) {
    console.error("ArcJet error in middleware, allowing request by default:", e);
    decision = null;
  }

  if (decision && decision.isDenied && decision.isDenied()) {
    return new NextResponse(createRateLimitOverlay(), {
      status: 429,
      headers: {
        "Content-Type": "text/html",
        // Do not cache this response
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Retry-After": "60",
      },
    });
  }

  // If the request path isn't public, require authentication.
  // `createRouteMatcher` matcher function accepts the incoming `NextRequest`.
  if (!isPublicRoute(request)) {
    try {
      await auth.protect();
    } catch (authError) {
      // If authentication fails, redirect to sign-in and preserve the return URL.
      console.warn("Auth required — redirecting to sign-in from middleware.", authError);
      const signInUrl = new URL("/sign-in", request.url);
      return NextResponse.redirect(signInUrl);
    }
  }
});
export const config = {
  matcher: [
    "/((?!_next|[^?]*.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
