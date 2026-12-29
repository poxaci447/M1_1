"use strict";

/* =========================================
   1. 상수 및 애플리케이션 상태
   ========================================= */
const GITHUB_USERNAME = "poxaci447";
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos`;
const THEME_STORAGE_KEY = "portfolio-theme";
const SCROLL_HEADER_THRESHOLD = 60;
const SCROLL_TOP_THRESHOLD = 300;
const OBSERVER_THRESHOLD = 0.2;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const state = {
  theme: "light",
  isMenuOpen: false,
  projects: {
    status: "loading", // 'loading' | 'success' | 'error' | 'empty'
    items: [],
    errorMessage: "",
  },
  form: {
    errors: {
      name: "",
      email: "",
      message: "",
    },
    statusMessage: "",
    statusType: "", // '' | 'success' | 'error'
  },
};

/* =========================================
   2. DOM 요소 선택
   ========================================= */
const rootElement = document.documentElement;
const siteHeader = document.querySelector("#site-header");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav-link");
const anchorLinks = document.querySelectorAll('a[href^="#"]');
const hamburgerBtn = document.querySelector("#hamburger-btn");
const themeToggleBtn = document.querySelector("#theme-toggle");
const scrollTopBtn = document.querySelector("#scroll-top-btn");
const projectsContainer = document.querySelector("#projects-container");
const fadeSections = document.querySelectorAll(".fade-in");

const contactForm = document.querySelector("#contact-form");
const formFields = {
  name: {
    input: document.querySelector("#contact-name"),
    errorEl: document.querySelector("#name-error"),
  },
  email: {
    input: document.querySelector("#contact-email"),
    errorEl: document.querySelector("#email-error"),
  },
  message: {
    input: document.querySelector("#contact-message"),
    errorEl: document.querySelector("#message-error"),
  },
};
const formStatusEl = document.querySelector("#form-status");

/* =========================================
   3. 유틸리티 함수
   ========================================= */
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

/* =========================================
   4. 다크 모드 상태 관리 (이벤트 -> 상태 -> 렌더링)
   ========================================= */
const renderTheme = () => {
  const isDark = state.theme === "dark";

  if (isDark) {
    rootElement.setAttribute("data-theme", "dark");
  } else {
    rootElement.removeAttribute("data-theme");
  }

  themeToggleBtn.textContent = isDark ? "라이트 모드" : "다크 모드";
  themeToggleBtn.setAttribute("aria-pressed", String(isDark));
};

const setTheme = (nextTheme) => {
  state.theme = nextTheme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch (error) {
    console.warn("로컬스토리지에 테마를 저장할 수 없습니다.", error);
  }
  renderTheme();
};

const initTheme = () => {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    state.theme = savedTheme === "dark" ? "dark" : "light";
  } catch (error) {
    state.theme = "light";
  }
  renderTheme();
};

/* =========================================
   5. 햄버거 메뉴 & 스크롤 인터랙션
   ========================================= */
const renderMenu = () => {
  navMenu.classList.toggle("active", state.isMenuOpen);
  hamburgerBtn.classList.toggle("active", state.isMenuOpen);
  hamburgerBtn.setAttribute("aria-expanded", String(state.isMenuOpen));
  hamburgerBtn.setAttribute("aria-label", state.isMenuOpen ? "메뉴 닫기" : "메뉴 열기");
};

const setMenuOpen = (isOpen) => {
  state.isMenuOpen = isOpen;
  renderMenu();
};

const handleScroll = () => {
  const scrollY = window.scrollY;

  if (scrollY >= SCROLL_HEADER_THRESHOLD) {
    siteHeader.classList.add("scrolled");
  } else {
    siteHeader.classList.remove("scrolled");
  }

  if (scrollY >= SCROLL_TOP_THRESHOLD) {
    scrollTopBtn.classList.add("visible");
  } else {
    scrollTopBtn.classList.remove("visible");
  }
};

const initScrollAnimation = () => {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: OBSERVER_THRESHOLD }
  );

  fadeSections.forEach((section) => observer.observe(section));
};

/* =========================================
   6. GitHub API 연동 (로딩 / 성공 / 에러 / 빈 상태)
   ========================================= */
const createProjectCardMarkup = ({
  name,
  description,
  html_url: htmlUrl,
  language,
  stargazers_count: stars,
}) => {
  const safeName = escapeHtml(name);
  const safeDesc = escapeHtml(description || "저장소 설명이 등록되어 있지 않습니다.");
  const safeLang = escapeHtml(language || "Etc");
  const safeUrl = escapeHtml(htmlUrl);

  return `
    <article class="project-card">
      <div>
        <div class="project-header">
          <h3 class="project-title">${safeName}</h3>
          <span class="project-lang">${safeLang}</span>
        </div>
        <p class="project-desc">${safeDesc}</p>
      </div>
      <div class="project-footer">
        <span>★ ${stars}</span>
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="project-link">
          GitHub 보기 →
        </a>
      </div>
    </article>
  `;
};

const renderProjects = () => {
  const { status, items, errorMessage } = state.projects;

  if (status === "loading") {
    projectsContainer.innerHTML = `
      <div class="status-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>로딩 중...</p>
      </div>
    `;
    return;
  }

  if (status === "error") {
    projectsContainer.innerHTML = `
      <div class="status-box">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <p class="status-detail">${escapeHtml(errorMessage)}</p>
        <button type="button" id="retry-projects-btn" class="btn btn-primary">다시 시도</button>
      </div>
    `;

    const retryBtn = projectsContainer.querySelector("#retry-projects-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", fetchProjects);
    }
    return;
  }

  if (status === "empty") {
    projectsContainer.innerHTML = `
      <div class="status-box">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
    return;
  }

  projectsContainer.innerHTML = items.map(createProjectCardMarkup).join("");
};

const fetchProjects = async () => {
  state.projects = {
    status: "loading",
    items: [],
    errorMessage: "",
  };
  renderProjects();

  try {
    const response = await fetch(GITHUB_API_URL);

    if (response.status === 403) {
      throw new Error("GitHub API 요청 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해 주세요.");
    }

    if (!response.ok) {
      throw new Error(`서버 응답 오류 (HTTP ${response.status})`);
    }

    const repos = await response.json();

    if (!Array.isArray(repos) || repos.length === 0) {
      state.projects = {
        status: "empty",
        items: [],
        errorMessage: "",
      };
      renderProjects();
      return;
    }

    const sortedRepos = [...repos].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );

    state.projects = {
      status: "success",
      items: sortedRepos,
      errorMessage: "",
    };
    renderProjects();
  } catch (error) {
    state.projects = {
      status: "error",
      items: [],
      errorMessage: error.message || "네트워크 연결을 확인해 주세요.",
    };
    renderProjects();
  }
};

/* =========================================
   7. Contact 폼 유효성 검사 (이벤트 -> 상태 -> 렌더링)
   ========================================= */
const validateField = (fieldName, rawValue) => {
  const value = rawValue.trim();

  if (fieldName === "name") {
    return value.length === 0 ? "이름을 입력해 주세요." : "";
  }

  if (fieldName === "email") {
    if (value.length === 0) {
      return "이메일을 입력해 주세요.";
    }
    return EMAIL_REGEX.test(value) ? "" : "올바른 이메일 형식을 입력해 주세요.";
  }

  if (fieldName === "message") {
    return value.length === 0 ? "메시지를 입력해 주세요." : "";
  }

  return "";
};

const renderFormState = () => {
  Object.entries(formFields).forEach(([fieldName, { input, errorEl }]) => {
    const message = state.form.errors[fieldName];
    errorEl.textContent = message;

    if (message) {
      input.classList.add("is-invalid");
    } else {
      input.classList.remove("is-invalid");
    }
  });

  formStatusEl.textContent = state.form.statusMessage;
  formStatusEl.classList.remove("success", "error");

  if (state.form.statusType) {
    formStatusEl.classList.add(state.form.statusType);
  }
};

const handleFieldInput = (fieldName) => {
  const { input } = formFields[fieldName];
  state.form.errors[fieldName] = validateField(fieldName, input.value);
  state.form.statusMessage = "";
  state.form.statusType = "";
  renderFormState();
};

const handleFormSubmit = (event) => {
  event.preventDefault();

  let hasError = false;

  Object.entries(formFields).forEach(([fieldName, { input }]) => {
    const errorMsg = validateField(fieldName, input.value);
    state.form.errors[fieldName] = errorMsg;
    if (errorMsg) {
      hasError = true;
    }
  });

  if (hasError) {
    state.form.statusMessage = "입력 항목을 다시 확인해 주세요.";
    state.form.statusType = "error";
    renderFormState();
    return;
  }

  const senderName = formFields.name.input.value.trim();
  contactForm.reset();
  state.form.statusMessage = `${senderName}님의 메시지가 성공적으로 접수되었습니다!`;
  state.form.statusType = "success";
  renderFormState();
};

/* =========================================
   8. 이벤트 바인딩 및 앱 초기화
   ========================================= */
const bindEvents = () => {
  themeToggleBtn.addEventListener("click", () => {
    const nextTheme = state.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });

  hamburgerBtn.addEventListener("click", () => {
    setMenuOpen(!state.isMenuOpen);
  });

  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") {
        return;
      }

      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        event.preventDefault();
        targetSection.scrollIntoView({ behavior: "smooth" });
      }

      if (state.isMenuOpen) {
        setMenuOpen(false);
      }
    });
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (state.isMenuOpen) {
        setMenuOpen(false);
      }
    });
  });

  window.addEventListener("scroll", handleScroll);

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  Object.keys(formFields).forEach((fieldName) => {
    formFields[fieldName].input.addEventListener("input", () => {
      handleFieldInput(fieldName);
    });
  });

  contactForm.addEventListener("submit", handleFormSubmit);
};

const initApp = () => {
  initTheme();
  bindEvents();
  handleScroll();
  initScrollAnimation();
  fetchProjects();
};

initApp();