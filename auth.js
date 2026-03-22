// ============================================================
// ARPLAY — MODULE AUTH OPTIMISÉ (SANS setTimeout + LOADER)
// ============================================================

window.ArPlayAuth = (function () {
  const SUPABASE_URL = "https://qwenoqeprbibwqfcaciu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_R8-i0r9wjxidY8_dlPrIrw_8QWpKH5c";
  const LOGIN_PAGE = "login.html";

  const PROTECTED_PATHS = [
    "matchs.html",
    "classement.html",
    "communaute.html",
    "trouver-match.html",
    "creer-tournoi.html",
    "mes-statistiques.html",
    "equipes.html",
    "forum.html",
    "blog.html",
    "evenements.html",
    "academie.html",
    "ambassadeurs.html",
    "carrieres.html",
    "presse.html",
    "contact.html",
  ];

  let _sb = null;
  let _session = null;

  // ── Loader ────────────────────────────────────────────────
  function showLoader() {
    let loader = document.getElementById("arplay-loader");
    if (!loader) {
      loader = document.createElement("div");
      loader.id = "arplay-loader";
      loader.innerHTML = `
        <div style="
          border:4px solid #222;
          border-top:4px solid #00e87a;
          border-radius:50%;
          width:40px;height:40px;
          animation:spin 1s linear infinite;
        "></div>
        <style>
          @keyframes spin { 100% { transform: rotate(360deg); } }
        </style>
      `;
      loader.style.cssText = `
        position:fixed;top:50%;left:50%;
        transform:translate(-50%,-50%);
        z-index:9999;
      `;
      document.body.appendChild(loader);
    }
    loader.style.display = "block";
  }

  function hideLoader() {
    const loader = document.getElementById("arplay-loader");
    if (loader) loader.style.display = "none";
  }

  // ── Supabase ──────────────────────────────────────────────
  function getSB() {
    if (_sb) return _sb;
    if (window.supabase && window.supabase.createClient) {
      _sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }
    return _sb;
  }

  async function getSession() {
    const sb = getSB();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data.session;
  }

  // ── Protection page ───────────────────────────────────────
  async function requireAuth() {
    const page = window.location.pathname.split("/").pop() || "index.html";
    if (!PROTECTED_PATHS.includes(page)) return;

    showLoader();

    const session = await getSession();

    if (!session) {
      const dest = encodeURIComponent(window.location.href);
      window.location.href = `${LOGIN_PAGE}?redirect=${dest}`;
    } else {
      _session = session;
      updateNavUI(session);
    }

    hideLoader();
  }

  // ── Protection des liens ─────────────────────────────────
  function protectLinks() {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;

      const dest = href.split("/").pop().split("?")[0];
      if (!PROTECTED_PATHS.includes(dest)) return;

      link.addEventListener("click", async (e) => {
        showLoader();

        const session = await getSession();

        if (!session) {
          e.preventDefault();
          const full = link.href;
          const encoded = encodeURIComponent(full);
          window.location.href = `${LOGIN_PAGE}?redirect=${encoded}`;
        }

        hideLoader();
      });
    });
  }

  // ── Init ─────────────────────────────────────────────────
  async function init() {
    const sb = getSB();
    if (!sb) return;

    const session = await getSession();
    _session = session;
    updateNavUI(session);

    sb.auth.onAuthStateChange((event, session) => {
      _session = session;
      updateNavUI(session);

      if (event === "SIGNED_IN") {
        const params = new URLSearchParams(window.location.search);
        const dest = params.get("redirect");
        if (dest) window.location.href = decodeURIComponent(dest);
      }

      if (event === "SIGNED_OUT") {
        const page = window.location.pathname.split("/").pop() || "";
        if (PROTECTED_PATHS.includes(page)) {
          window.location.href = "arplay.html";
        }
      }
    });
  }

  // ── UI NAV (simplifié, tu peux garder ton design actuel) ──
  function updateNavUI(session) {
    const navCta = document.querySelector(".nav-cta");
    if (!navCta) return;

    if (session) {
      navCta.style.display = "none";
    } else {
      navCta.style.display = "";
    }
  }

  // ── Logout ───────────────────────────────────────────────
  async function logout() {
    const sb = getSB();
    if (!sb) return;
    await sb.auth.signOut();
  }

  // ── Boot propre ──────────────────────────────────────────
  document.addEventListener("DOMContentLoaded", () => {
    init();
    protectLinks();
    requireAuth();
  });

  return { init, requireAuth, protectLinks, logout };
})();
