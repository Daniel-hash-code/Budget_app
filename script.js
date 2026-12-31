// ======================================
// ROOMIEBUDGET - SAMPLE TRANSACTION DATA
// ======================================

// Helper: creates dates relative to today.
// This keeps sample data relevant whenever you open the app.
function getDateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);

  return date.toISOString().split("T")[0];
}

// Dashboard chart instances
let spendingChart = null;
let monthlyChart = null;
let trendChart = null;

// Sample transactions
const transactions = [
  {
    id: 1,
    name: "Groceries",
    category: "Food",
    type: "shared",
    amount: 1500,
    paidBy: "Daniel",
    date: getDateDaysAgo(0),
  },
  {
    id: 2,
    name: "Bus Fare",
    category: "Transport",
    type: "personal",
    amount: 200,
    paidBy: "Daniel",
    date: getDateDaysAgo(0),
  },
  {
    id: 3,
    name: "Shared Supplies",
    category: "Household",
    type: "shared",
    amount: 800,
    paidBy: "Daniel",
    date: getDateDaysAgo(1),
  },
  {
    id: 4,
    name: "Electricity Tokens",
    category: "Utilities",
    type: "shared",
    amount: 1000,
    paidBy: "Roommate 1",
    date: getDateDaysAgo(3),
  },
  {
    id: 5,
    name: "Lunch",
    category: "Food",
    type: "personal",
    amount: 450,
    paidBy: "Daniel",
    date: getDateDaysAgo(5),
  },
  {
    id: 6,
    name: "Internet",
    category: "Utilities",
    type: "shared",
    amount: 2500,
    paidBy: "Roommate 2",
    date: getDateDaysAgo(9),
  },
  {
    id: 7,
    name: "Shopping",
    category: "Personal Care",
    type: "personal",
    amount: 1200,
    paidBy: "Daniel",
    date: getDateDaysAgo(14),
  },
  {
    id: 8,
    name: "Water Bill",
    category: "Utilities",
    type: "shared",
    amount: 900,
    paidBy: "Daniel",
    date: getDateDaysAgo(25),
  },
  {
    id: 9,
    name: "House Cleaning Items",
    category: "Household",
    type: "shared",
    amount: 1100,
    paidBy: "Roommate 1",
    date: getDateDaysAgo(40),
  },
  {
    id: 10,
    name: "Personal Shopping",
    category: "Personal Care",
    type: "personal",
    amount: 1800,
    paidBy: "Daniel",
    date: getDateDaysAgo(65),
  },
  {
    id: 11,
    name: "House Rent",
    category: "Rent",
    type: "shared",
    amount: 12000,
    paidBy: "Daniel",
    date: getDateDaysAgo(100),
  },
  {
    id: 12,
    name: "Transport",
    category: "Transport",
    type: "personal",
    amount: 350,
    paidBy: "Daniel",
    date: getDateDaysAgo(190),
  },
];
// ======================================
// DASHBOARD PERIOD FILTER & CALCULATIONS
// ======================================

const PERSONAL_BUDGET = 10000;

// Convert YYYY-MM-DD into a local date
function parseLocalDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Remove time from a date
function getStartOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Get the selected period's date range
function getPeriodRange(period) {
  const today = getStartOfDay(new Date());

  let startDate;
  let endDate = new Date(today);

  switch (period) {
    case "today":
      startDate = new Date(today);
      break;

    case "week":
      startDate = new Date(today);
      startDate.setDate(today.getDate() - ((today.getDay() + 6) % 7));
      break;

    case "month":
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      break;

    case "semester": {
      // Temporary default: calendar half-year.
      // We will make this editable in Settings later.
      const month = today.getMonth();

      if (month < 6) {
        startDate = new Date(today.getFullYear(), 0, 1);
        endDate = new Date(today.getFullYear(), 5, 30);
      } else {
        startDate = new Date(today.getFullYear(), 6, 1);
        endDate = new Date(today.getFullYear(), 11, 31);
      }
      break;
    }

    case "year":
      startDate = new Date(today.getFullYear(), 0, 1);
      break;

    default:
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
  }

  return { startDate, endDate };
}

// Filter transactions according to the selected period
function getFilteredTransactions(period) {
  const { startDate, endDate } = getPeriodRange(period);

  return transactions.filter((transaction) => {
    const transactionDate = parseLocalDate(transaction.date);

    return transactionDate >= startDate && transactionDate <= endDate;
  });
}

// Calculate dashboard figures
function calculateDashboardTotals(filteredTransactions) {
  const personalTransactions = filteredTransactions.filter(
    (transaction) => transaction.type === "personal",
  );

  const sharedTransactions = filteredTransactions.filter(
    (transaction) => transaction.type === "shared",
  );

  const personalSpending = personalTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  const sharedSpending = sharedTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  const remainingBudget = PERSONAL_BUDGET - personalSpending;

  const spendingPercentage =
    PERSONAL_BUDGET > 0 ? (personalSpending / PERSONAL_BUDGET) * 100 : 0;

  return {
    personalSpending,
    sharedSpending,
    remainingBudget,
    spendingPercentage,
  };
}

// Format amounts in Kenyan shillings
function formatCurrency(amount) {
  return "KSh " + amount.toLocaleString("en-KE");
}

// Update dashboard summary cards and budget progress
function updateDashboardSummary(totals) {
  const {
    personalSpending,
    sharedSpending,
    remainingBudget,
    spendingPercentage,
  } = totals;

  const budgetElement = document.getElementById("summaryBudget");
  const personalElement = document.getElementById("summaryPersonalSpending");
  const sharedElement = document.getElementById("summarySharedExpenses");
  const personalNote = document.getElementById("personalSpendingNote");
  const percentageElement = document.getElementById("budgetPercentage");
  const progressFill = document.getElementById("budgetProgressFill");
  const spentElement = document.getElementById("budgetSpent");
  const remainingElement = document.getElementById("budgetRemaining");

  if (budgetElement) {
    budgetElement.textContent = formatCurrency(PERSONAL_BUDGET);
  }

  if (personalElement) {
    personalElement.textContent = formatCurrency(personalSpending);
  }

  if (sharedElement) {
    sharedElement.textContent = formatCurrency(sharedSpending);
  }

  if (personalNote) {
    personalNote.textContent = `${spendingPercentage.toFixed(1)}% of your budget`;
  }

  if (percentageElement) {
    percentageElement.textContent = `${spendingPercentage.toFixed(1)}%`;
  }

  if (progressFill) {
    progressFill.style.width = `${Math.min(spendingPercentage, 100)}%`;
  }

  if (spentElement) {
    spentElement.textContent = `Spent: ${formatCurrency(personalSpending)}`;
  }

  if (remainingElement) {
    remainingElement.textContent = `Remaining: ${formatCurrency(remainingBudget)}`;
  }
}

// ======================================
// DISPLAY RECENT TRANSACTIONS
// ======================================

function renderRecentTransactions(filteredTransactions) {
  const transactionList = document.getElementById("transactionList");

  if (!transactionList) return;

  // Show the latest transactions first
  const recentTransactions = [...filteredTransactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (recentTransactions.length === 0) {
    transactionList.innerHTML = `
            <p class="empty-message">
                No transactions recorded for this period.
            </p>
        `;
    return;
  }

  transactionList.innerHTML = recentTransactions
    .map((transaction) => {
      const transactionType =
        transaction.type === "personal" ? "Personal" : "Shared";

      const formattedDate = parseLocalDate(transaction.date).toLocaleDateString(
        "en-KE",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
        },
      );

      return `
            <div class="transaction-item">
                <div>
                    <strong>${transaction.name}</strong>
                    <span>
                        ${transactionType} · ${transaction.category} · ${formattedDate}
                    </span>
                </div>

                <strong>-${formatCurrency(transaction.amount)}</strong>
            </div>
        `;
    })
    .join("");
}

// Refresh dashboard when the period changes
function refreshDashboard() {
  const periodFilter = document.getElementById("periodFilter");

  if (!periodFilter) return;

  const filteredTransactions = getFilteredTransactions(periodFilter.value);

  const totals = calculateDashboardTotals(filteredTransactions);

  updateDashboardSummary(totals);
  renderRecentTransactions(filteredTransactions);
  updateDashboardCharts(filteredTransactions, periodFilter.value);
}

// Listen for period selection changes
const periodFilter = document.getElementById("periodFilter");

if (periodFilter) {
  periodFilter.addEventListener("change", refreshDashboard);
  refreshDashboard();
}



// ======================================
// SHARED SIDEBAR AND MULTI-PAGE NAVIGATION
// ======================================
async function loadSharedSidebar() {
    const sidebarContainer = document.getElementById("sidebarContainer");

    // Stop if this page does not use the shared sidebar.
    if (!sidebarContainer) return;
    try {
        const response = await fetch("sidebar.html");
        if (!response.ok) {
            throw new Error(`Sidebar could not be loaded: ${response.status}`);
        }

        sidebarContainer.innerHTML = await response.text();
        initializeSidebar();

    } catch (error) {
        console.error("Shared sidebar error:", error);

        sidebarContainer.innerHTML = `
            <p style="padding: 20px; color: #e74c3c;">
                Navigation could not be loaded. Please refresh the page.
            </p>
        `;
    }
}


// ======================================
// SIDEBAR INITIALIZATION
// ======================================

function initializeSidebar() {
    const appContainer = document.getElementById("appContainer");
    const menuToggle = document.getElementById("menuToggle");
    const navigationLinks = document.querySelectorAll("#sidebarContainer .nav-link");

    if (!appContainer || !menuToggle) {
        console.error("Sidebar controls could not be found.");
        return;
    }

    // RESTORE SIDEBAR STATE
    const savedSidebarState = localStorage.getItem("roomieSidebarCollapsed");

    if (savedSidebarState === null || savedSidebarState === "true") {
        appContainer.classList.add("sidebar-collapsed");
    } else {
        appContainer.classList.remove("sidebar-collapsed");
    }

    // UPDATE ACCESSIBILITY ATTRIBUTES
    function updateToggleAttributes() {
        const isExpanded = !appContainer.classList.contains("sidebar-collapsed");

        menuToggle.setAttribute("aria-expanded", isExpanded);
        menuToggle.setAttribute( "aria-label",
            isExpanded ? "Collapse navigation" : "Expand navigation"
        );

        menuToggle.setAttribute("title",
            isExpanded ? "Collapse navigation" : "Expand navigation"
        );
    }

    updateToggleAttributes();


    // EXPAND AND COLLAPSE SIDEBAR
    menuToggle.addEventListener("click", function () {
        appContainer.classList.toggle("sidebar-collapsed");

        const isCollapsed = appContainer.classList.contains("sidebar-collapsed");

        localStorage.setItem("roomieSidebarCollapsed",String(isCollapsed));

        updateToggleAttributes();
    });


    // HIGHLIGHT CURRENT PAGE
    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    navigationLinks.forEach(function (link) {
        const iconElement = link.querySelector("span");

        const linkLabel = link.textContent
            .replace(iconElement ? iconElement.textContent : "", "")
            .trim();

        link.setAttribute("data-tooltip", linkLabel);

        const linkPage = new URL(
            link.href,
            window.location.href
        ).pathname.split("/").pop();

        if (linkPage === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        } else {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        }
    });
}

// LOAD THE SHARED SIDEBAR
loadSharedSidebar();



// ======================================
// DYNAMIC DASHBOARD CHARTS
// ======================================

// Create chart time intervals
function getChartBuckets(period) {
  const { startDate, endDate } = getPeriodRange(period);
  const buckets = [];

  // Today: one bucket
  if (period === "today") {
    return [
      {
        label: "Today",
        start: startDate,
        end: endDate,
      },
    ];
  }

  // This week: seven daily buckets
  if (period === "week") {
    for (let i = 0; i < 7; i++) {
      const start = new Date(startDate);
      start.setDate(startDate.getDate() + i);

      buckets.push({
        label: start.toLocaleDateString("en-KE", {
          weekday: "short",
        }),
        start,
        end: start,
      });
    }

    return buckets;
  }

  // This month: weekly buckets
  if (period === "month") {
    let current = new Date(startDate);
    let week = 1;

    while (current <= endDate) {
      const start = new Date(current);
      const end = new Date(current);

      end.setDate(end.getDate() + 6);

      if (end > endDate) {
        end.setTime(endDate.getTime());
      }

      buckets.push({
        label: `Week ${week}`,
        start,
        end,
      });

      current.setDate(current.getDate() + 7);
      week++;
    }

    return buckets;
  }

  // Semester and year: monthly buckets
  let current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

  while (current <= endDate) {
    const start = new Date(current);

    const end = new Date(current.getFullYear(), current.getMonth() + 1, 0);

    buckets.push({
      label: current.toLocaleDateString("en-KE", {
        month: "short",
      }),
      start,
      end,
    });

    current.setMonth(current.getMonth() + 1);
  }

  return buckets;
}

// Calculate spending for each time interval
function getBucketTotals(filteredTransactions, buckets) {
  return buckets.map((bucket) => {
    const bucketTransactions = filteredTransactions.filter((transaction) => {
      const date = parseLocalDate(transaction.date);

      return date >= bucket.start && date <= bucket.end;
    });

    const personal = bucketTransactions
      .filter((item) => item.type === "personal")
      .reduce((sum, item) => sum + item.amount, 0);

    const shared = bucketTransactions
      .filter((item) => item.type === "shared")
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      personal,
      shared,
      total: personal + shared,
    };
  });
}

// Create or update the spending breakdown chart
function updateSpendingChart(filteredTransactions) {
  const canvas = document.getElementById("spendingChart");

  if (!canvas || typeof Chart === "undefined") return;

  const personalTransactions = filteredTransactions.filter(
    (item) => item.type === "personal",
  );

  const categoryTotals = {};

  personalTransactions.forEach((transaction) => {
    categoryTotals[transaction.category] =
      (categoryTotals[transaction.category] || 0) + transaction.amount;
  });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  if (spendingChart) {
    spendingChart.data.labels = labels;
    spendingChart.data.datasets[0].data = values;
    spendingChart.update();
    return;
  }

  spendingChart = new Chart(canvas, {
    type: "doughnut",

    data: {
      labels,
      datasets: [
        {
          label: "Personal Spending",
          data: values,
          backgroundColor: [
            "#218c43",
            "#333333",
            "#83c995",
            "#c9d8cc",
            "#9bc7a8",
            "#777777",
          ],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// Create or update monthly spending comparison
function updateMonthlyChart(filteredTransactions, period) {
  const canvas = document.getElementById("monthlyChart");

  if (!canvas || typeof Chart === "undefined") return;

  const buckets = getChartBuckets(period);
  const totals = getBucketTotals(filteredTransactions, buckets);

  const labels = buckets.map((bucket) => bucket.label);
  const personalData = totals.map((item) => item.personal);
  const sharedData = totals.map((item) => item.shared);

  if (monthlyChart) {
    monthlyChart.data.labels = labels;
    monthlyChart.data.datasets[0].data = personalData;
    monthlyChart.data.datasets[1].data = sharedData;
    monthlyChart.update();
    return;
  }

  monthlyChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels,

      datasets: [
        {
          label: "Personal Spending",
          data: personalData,
          backgroundColor: "#218c43",
        },
        {
          label: "Shared Spending",
          data: sharedData,
          backgroundColor: "#333333",
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
        },
      },

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// Create or update spending trend
function updateTrendChart(filteredTransactions, period) {
  const canvas = document.getElementById("trendChart");

  if (!canvas || typeof Chart === "undefined") return;

  const buckets = getChartBuckets(period);
  const totals = getBucketTotals(filteredTransactions, buckets);

  const labels = buckets.map((bucket) => bucket.label);
  const spendingData = totals.map((item) => item.total);

  if (trendChart) {
    trendChart.data.labels = labels;
    trendChart.data.datasets[0].data = spendingData;
    trendChart.update();
    return;
  }

  trendChart = new Chart(canvas, {
    type: "line",

    data: {
      labels,

      datasets: [
        {
          label: "Total Spending",
          data: spendingData,
          borderColor: "#218c43",
          backgroundColor: "rgba(33, 140, 67, 0.12)",
          fill: true,
          tension: 0.35,
          pointRadius: 4,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
        },
      },

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// Update all dashboard charts
function updateDashboardCharts(filteredTransactions, period) {
  updateSpendingChart(filteredTransactions);
  updateMonthlyChart(filteredTransactions, period);
  updateTrendChart(filteredTransactions, period);
}

// Initialize dashboard charts after all chart functions are ready
refreshDashboard();

/* =========================================
   ROOMIEBUDGET SETTINGS FUNCTIONALITY
========================================= */

(function () {
  const settingsKey = "roomieBudgetSettings";

  const defaultSettings = {
    theme: "system",
    semesters: [],
    defaultPeriod: "month",
    customStart: "",
    customEnd: "",
    defaultBudget: 10000,
    budgetPeriod: "monthly",
    currency: "KES",
    defaultSharing: "equal",
    settlementPreference: "manual",
    notifications: {
      budget: true,
      expenses: true,
      settlements: true,
      savings: true,
    },
    profile: {
      name: "",
      email: "",
      phone: "",
    },
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(settingsKey));

      if (!saved || typeof saved !== "object") {
        return structuredClone(defaultSettings);
      }

      return {
        ...defaultSettings,
        ...saved,
        notifications: {
          ...defaultSettings.notifications,
          ...(saved.notifications || {}),
        },
        profile: {
          ...defaultSettings.profile,
          ...(saved.profile || {}),
        },
        semesters: Array.isArray(saved.semesters) ? saved.semesters : [],
      };
    } catch (error) {
      console.error("Could not load settings:", error);
      return structuredClone(defaultSettings);
    }
  }

  let settings = loadSettings();
  let editingSemesterId = null;


  // -----------------------------------------
  // THEME PREFERENCES
  // -----------------------------------------

  const systemThemePreference = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme(preference = settings.theme) {
    const activeTheme =
      preference === "system"
        ? systemThemePreference.matches
          ? "dark"
          : "light"
        : preference;

    document.documentElement.setAttribute("data-theme", activeTheme);
  }

  // Apply the saved theme on every page.
  applyTheme();

  // Update the theme if the operating system preference changes.
  systemThemePreference.addEventListener("change", function () {
    if (settings.theme === "system") {
      applyTheme();
    }
  });


  function saveSettings() {
    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error("Could not save settings:", error);
      showMessage("Settings could not be saved in this browser.");
      return false;
    }
  }

  function showMessage(message) {
    const messageBox = document.getElementById("settingsMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.classList.add("show");

    setTimeout(() => {
      messageBox.classList.remove("show");
    }, 3500);
  }


  // -----------------------------------------
  // APPEARANCE PREFERENCES
  // -----------------------------------------

  const themePreference = document.getElementById("themePreference");

  if (themePreference) {
    themePreference.addEventListener("change", function () {
      settings.theme = themePreference.value;

      if (saveSettings()) {
        applyTheme(settings.theme);
        showMessage("Appearance preference saved.");
      }
    });
  }


  // -----------------------------------------
  // SEMESTER CONFIGURATION
  // -----------------------------------------

  const semesterForm = document.getElementById("semesterForm");

  const semesterName = document.getElementById("semesterName");
  const semesterStart = document.getElementById("semesterStart");
  const semesterEnd = document.getElementById("semesterEnd");
  const semesterList = document.getElementById("semesterList");

  const semesterSubmitBtn = document.getElementById("semesterSubmitBtn");
  const cancelSemesterEdit = document.getElementById("cancelSemesterEdit");

  function resetSemesterForm() {
    semesterForm.reset();
    editingSemesterId = null;
    semesterSubmitBtn.textContent = "Add Semester";
    cancelSemesterEdit.hidden = true;
  }

  function renderSemesters() {
    if (!semesterList) return;

    if (settings.semesters.length === 0) {
      semesterList.innerHTML =
        '<p class="settings-empty">No semesters added yet.</p>';
      return;
    }

    semesterList.innerHTML = settings.semesters
      .map(
        (semester) => `
            <div class="semester-item">
                <div class="semester-details">
                    <strong>${escapeHTML(semester.name)}</strong>
                    <span>${semester.start} to ${semester.end}</span>
                </div>

                <div class="semester-actions">
                    <button type="button"
                        data-semester-edit="${semester.id}">
                        Edit
                    </button>

                    <button type="button"
                        class="delete-semester"
                        data-semester-delete="${semester.id}">
                        Delete
                    </button>
                </div>
            </div>
        `,
      )
      .join("");
  }

  function escapeHTML(value) {
    return String(value).replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[character],
    );
  }

  if (semesterForm) {
    semesterForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = semesterName.value.trim();
      const start = semesterStart.value;
      const end = semesterEnd.value;

      if (!name || !start || !end) {
        showMessage("Please complete all semester fields.");
        return;
      }

      if (start > end) {
        showMessage("The semester end date must be after its start date.");
        return;
      }

      if (editingSemesterId) {
        const semester = settings.semesters.find(
          (item) => item.id === editingSemesterId,
        );

        if (semester) {
          semester.name = name;
          semester.start = start;
          semester.end = end;
        }
      } else {
        settings.semesters.push({
          id: String(Date.now()),
          name,
          start,
          end,
        });
      }

      if (saveSettings()) {
        renderSemesters();
        resetSemesterForm();
        showMessage("Semester settings saved successfully.");
      }
    });
  }

  if (semesterList) {
    semesterList.addEventListener("click", function (event) {
      const editButton = event.target.closest("[data-semester-edit]");
      const deleteButton = event.target.closest("[data-semester-delete]");

      if (editButton) {
        const id = editButton.dataset.semesterEdit;

        const semester = settings.semesters.find((item) => item.id === id);

        if (!semester) return;

        editingSemesterId = id;
        semesterName.value = semester.name;
        semesterStart.value = semester.start;
        semesterEnd.value = semester.end;

        semesterSubmitBtn.textContent = "Update Semester";
        cancelSemesterEdit.hidden = false;

        semesterForm.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }

      if (deleteButton) {
        const id = deleteButton.dataset.semesterDelete;

        const confirmed = confirm(
          "Are you sure you want to delete this semester configuration?",
        );

        if (!confirmed) return;

        settings.semesters = settings.semesters.filter(
          (item) => item.id !== id,
        );

        if (saveSettings()) {
          renderSemesters();
          
          showMessage("Semester configuration deleted.");
        }
      }
    });
  }

  if (cancelSemesterEdit) {
    cancelSemesterEdit.addEventListener("click", resetSemesterForm);
  }

  // -----------------------------------------
  // DEFAULT DASHBOARD PERIOD
  // -----------------------------------------

  const defaultPeriod = document.getElementById("defaultPeriod");
  const defaultCustomRange = document.getElementById("defaultCustomRange");

  const defaultCustomStart = document.getElementById("defaultCustomStart");

  const defaultCustomEnd = document.getElementById("defaultCustomEnd");

  function updateCustomRangeVisibility() {
    if (!defaultPeriod || !defaultCustomRange) return;

    defaultCustomRange.hidden = defaultPeriod.value !== "custom";
  }

  if (defaultPeriod) {
    defaultPeriod.addEventListener("change", updateCustomRangeVisibility);
  }

  const savePeriodSettings = document.getElementById("savePeriodSettings");

  if (savePeriodSettings) {
    savePeriodSettings.addEventListener("click", function () {
      settings.defaultPeriod = defaultPeriod.value;

      if (defaultPeriod.value === "custom") {
        const start = defaultCustomStart.value;
        const end = defaultCustomEnd.value;

        if (!start || !end || start > end) {
          showMessage("Please enter a valid custom date range.");
          return;
        }

        settings.customStart = start;
        settings.customEnd = end;
      }

      if (
        settings.defaultPeriod === "semester" &&
        settings.semesters.length === 0
      ) {
        showMessage("Add a semester before selecting this period.");
        return;
      }

      if (saveSettings()) {
        showMessage("Dashboard period preference saved.");
      }
    });
  }

  // -----------------------------------------
  // PERSONAL BUDGET PREFERENCES
  // -----------------------------------------

  const saveBudgetSettings = document.getElementById("saveBudgetSettings");

  if (saveBudgetSettings) {
    saveBudgetSettings.addEventListener("click", function () {
      const amount = Number(document.getElementById("defaultBudget").value);

      if (!Number.isFinite(amount) || amount < 0) {
        showMessage("Enter a valid budget amount.");
        return;
      }

      settings.defaultBudget = amount;
      settings.budgetPeriod = document.getElementById("budgetPeriod").value;
      settings.currency = document.getElementById("currency").value;

      if (saveSettings()) {
        showMessage("Budget preferences saved.");
      }
    });
  }

  // -----------------------------------------
  // HOUSEHOLD PREFERENCES
  // -----------------------------------------

  const saveHouseholdSettings = document.getElementById(
    "saveHouseholdSettings",
  );

  if (saveHouseholdSettings) {
    saveHouseholdSettings.addEventListener("click", function () {
      settings.defaultSharing = document.getElementById("defaultSharing").value;

      settings.settlementPreference = document.getElementById(
        "settlementPreference",
      ).value;

      if (saveSettings()) {
        showMessage("Household preferences saved.");
      }
    });
  }

  // -----------------------------------------
  // NOTIFICATION PREFERENCES
  // -----------------------------------------

  const saveNotificationSettings = document.getElementById(
    "saveNotificationSettings",
  );

  if (saveNotificationSettings) {
    saveNotificationSettings.addEventListener("click", function () {
      settings.notifications = {
        budget: document.getElementById("budgetAlerts").checked,
        expenses: document.getElementById("expenseAlerts").checked,
        settlements: document.getElementById("settlementAlerts").checked,
        savings: document.getElementById("savingsAlerts").checked,
      };

      if (saveSettings()) {
        showMessage("Notification preferences saved.");
      }
    });
  }

  // -----------------------------------------
  // PROFILE SETTINGS
  // -----------------------------------------

  const saveProfileSettings = document.getElementById("saveProfileSettings");

  if (saveProfileSettings) {
    saveProfileSettings.addEventListener("click", function () {
      settings.profile = {
        name: document.getElementById("profileName").value.trim(),
        email: document.getElementById("profileEmail").value.trim(),
        phone: document.getElementById("profilePhone").value.trim(),
      };

      if (saveSettings()) {
        showMessage("Profile information saved.");
      }
    });
  }

  // -----------------------------------------
  // EXPORT SETTINGS
  // -----------------------------------------

  const exportSettings = document.getElementById("exportSettings");

  if (exportSettings) {
    exportSettings.addEventListener("click", function () {
      const fileContent = JSON.stringify(settings, null, 2);

      const file = new Blob([fileContent], { type: "application/json" });

      const downloadURL = URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = downloadURL;
      link.download = "roomiebudget-settings.json";
      link.click();

      URL.revokeObjectURL(downloadURL);

      showMessage("Settings export prepared.");
    });
  }

  // -----------------------------------------
  // LOAD SAVED VALUES INTO THE FORM
  // -----------------------------------------

  function loadFormValues() {
    if (!document.getElementById("settingsPage")) return;

    renderSemesters();

    const themeSelect = document.getElementById("themePreference");

    if (themeSelect) {
        themeSelect.value = settings.theme;
    }

    document.getElementById("defaultPeriod").value = settings.defaultPeriod;

    document.getElementById("defaultCustomStart").value = settings.customStart;

    document.getElementById("defaultCustomEnd").value = settings.customEnd;

    document.getElementById("defaultBudget").value = settings.defaultBudget;

    document.getElementById("budgetPeriod").value = settings.budgetPeriod;

    document.getElementById("currency").value = settings.currency;

    document.getElementById("defaultSharing").value = settings.defaultSharing;

    document.getElementById("settlementPreference").value =
      settings.settlementPreference;

    document.getElementById("budgetAlerts").checked =
      settings.notifications.budget;

    document.getElementById("expenseAlerts").checked =
      settings.notifications.expenses;

    document.getElementById("settlementAlerts").checked =
      settings.notifications.settlements;

    document.getElementById("savingsAlerts").checked =
      settings.notifications.savings;

    document.getElementById("profileName").value = settings.profile.name;

    document.getElementById("profileEmail").value = settings.profile.email;

    document.getElementById("profilePhone").value = settings.profile.phone;

    updateCustomRangeVisibility();
  }

  loadFormValues();
})();



/* =========================================
   ROOMIEBUDGET CATEGORIES
========================================= */

(function () {
  const categoriesKey = "roomieCategories";

  const defaultCategories = [
    { id: "cat-1", name: "Food", description: "Groceries and meals", type: "both", icon: "🍽️", color: "#218c43", archived: false },
    { id: "cat-2", name: "Transport", description: "Travel and commuting", type: "both", icon: "🚌", color: "#3498db", archived: false },
    { id: "cat-3", name: "Rent", description: "Accommodation expenses", type: "shared", icon: "🏠", color: "#9b59b6", archived: false },
    { id: "cat-4", name: "Utilities", description: "Electricity, water and internet", type: "both", icon: "💡", color: "#f39c12", archived: false },
    { id: "cat-5", name: "Household", description: "Shared household supplies", type: "shared", icon: "🧹", color: "#16a085", archived: false },
    { id: "cat-6", name: "Personal Care", description: "Personal hygiene and care", type: "personal", icon: "🧴", color: "#e84393", archived: false },
    { id: "cat-7", name: "Education", description: "Learning and educational expenses", type: "personal", icon: "📚", color: "#2980b9", archived: false },
    { id: "cat-8", name: "Healthcare", description: "Medical and health expenses", type: "both", icon: "🏥", color: "#e74c3c", archived: false },
    { id: "cat-9", name: "Entertainment", description: "Leisure and recreation", type: "both", icon: "🎮", color: "#8e44ad", archived: false },
    { id: "cat-10", name: "Shopping", description: "General shopping expenses", type: "both", icon: "🛍️", color: "#d35400", archived: false },
    { id: "cat-11", name: "Savings", description: "Money set aside for future goals", type: "personal", icon: "💰", color: "#27ae60", archived: false },
    { id: "cat-12", name: "Other", description: "Miscellaneous expenses", type: "both", icon: "📦", color: "#7f8c8d", archived: false }
  ];

  // -----------------------------------------
  // LOAD AND SAVE CATEGORIES
  // -----------------------------------------

  function loadCategories() {
    try {
      const saved = localStorage.getItem(categoriesKey);

      if (saved === null) {
        localStorage.setItem(
          categoriesKey,
          JSON.stringify(defaultCategories)
        );

        return defaultCategories.map(category => ({ ...category }));
      }

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        throw new Error("Invalid categories data.");
      }

      return parsed;
    } catch (error) {
      console.error("Could not load categories:", error);
      return defaultCategories.map(category => ({ ...category }));
    }
  }

  let categories = loadCategories();
  let editingCategoryId = null;
  let activeFilter = "all";

  function saveCategories() {
    try {
      localStorage.setItem(
        categoriesKey,
        JSON.stringify(categories)
      );

      return true;
    } catch (error) {
      console.error("Could not save categories:", error);
      alert("Categories could not be saved. Check your browser storage.");
      return false;
    }
  }

  // -----------------------------------------
  // HTML SAFETY
  // -----------------------------------------

  function escapeCategoryHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  // -----------------------------------------
  // PAGE ELEMENTS
  // -----------------------------------------

  const categoryList = document.getElementById("categoryList");
  const categorySearch = document.getElementById("categorySearch");

  const totalCategories = document.getElementById("totalCategories");
  const personalCategories = document.getElementById("personalCategories");
  const sharedCategories = document.getElementById("sharedCategories");
  const archivedCategories = document.getElementById("archivedCategories");

  const addCategoryBtn = document.getElementById("addCategoryBtn");
  const categoryModal = document.getElementById("categoryModal");
  const categoryForm = document.getElementById("categoryForm");

  const categoryModalTitle = document.getElementById("categoryModalTitle");
  const categoryName = document.getElementById("categoryName");
  const categoryDescription = document.getElementById("categoryDescription");
  const categoryType = document.getElementById("categoryType");
  const categoryIcon = document.getElementById("categoryIcon");
  const categoryColor = document.getElementById("categoryColor");

  const categoryFormMessage = document.getElementById("categoryFormMessage");
  const saveCategoryBtn = document.getElementById("saveCategoryBtn");

  const closeCategoryModal = document.getElementById("closeCategoryModal");
  const cancelCategoryBtn = document.getElementById("cancelCategoryBtn");

  // -----------------------------------------
  // SUMMARY CARDS
  // -----------------------------------------

  function updateCategorySummary() {
    const activeCategories = categories.filter(category => !category.archived);

    const personalCount = activeCategories.filter(
      category => category.type === "personal" || category.type === "both"
    ).length;

    const sharedCount = activeCategories.filter(
      category => category.type === "shared" || category.type === "both"
    ).length;

    const archivedCount = categories.filter(
      category => category.archived
    ).length;

    if (totalCategories) {
      totalCategories.textContent = activeCategories.length;
    }

    if (personalCategories) {
      personalCategories.textContent = personalCount;
    }

    if (sharedCategories) {
      sharedCategories.textContent = sharedCount;
    }

    if (archivedCategories) {
      archivedCategories.textContent = archivedCount;
    }
  }

  // -----------------------------------------
  // CATEGORY FILTERING
  // -----------------------------------------

  function getVisibleCategories() {
    const searchTerm = categorySearch
      ? categorySearch.value.trim().toLowerCase()
      : "";

    return categories.filter(category => {
      const isArchived = Boolean(category.archived);

      let matchesFilter = false;

      if (activeFilter === "archived") {
        matchesFilter = isArchived;
      } else if (activeFilter === "personal") {
        matchesFilter =
          !isArchived &&
          (category.type === "personal" || category.type === "both");
      } else if (activeFilter === "shared") {
        matchesFilter =
          !isArchived &&
          (category.type === "shared" || category.type === "both");
      } else {
        matchesFilter = !isArchived;
      }

      const matchesSearch =
        category.name.toLowerCase().includes(searchTerm) ||
        (category.description || "").toLowerCase().includes(searchTerm);

      return matchesFilter && matchesSearch;
    });
  }

  // -----------------------------------------
  // DISPLAY CATEGORIES
  // -----------------------------------------
  function renderCategories() {
    if (!categoryList) return;

    const visibleCategories = getVisibleCategories();
    if (visibleCategories.length === 0) {
      categoryList.innerHTML = `
        <div class="empty-state">
          <h3>No categories found</h3>
          <p>
            ${
              activeFilter === "archived"
                ? "There are no archived categories."
                : "Try another search or add a new category."
            }
          </p>
        </div>
      `;

      updateCategorySummary();
      return;
    }

    categoryList.innerHTML = visibleCategories.map(category => {
      const name = escapeCategoryHTML(category.name);
      const description = escapeCategoryHTML(
        category.description || "No description provided."
      );
      const icon = escapeCategoryHTML(category.icon || "📦");

      const color = /^#[0-9a-fA-F]{6}$/.test(category.color)
        ? category.color
        : "#218c43";

      const typeLabel = {
        personal: "Personal",
        shared: "Shared",
        both: "Personal & Shared"
      }[category.type] || "Unspecified";

      const actions = category.archived
        ? `
          <button type="button" class="category-action-btn"
            data-category-restore="${escapeCategoryHTML(category.id)}">
            Restore
          </button>
          <button type="button" class="category-action-btn delete"
            data-category-delete="${escapeCategoryHTML(category.id)}">
            Delete
          </button>
        `
        : `
          <button type="button" class="category-action-btn"
            data-category-edit="${escapeCategoryHTML(category.id)}">
            Edit
          </button>
          <button type="button" class="category-action-btn"
            data-category-archive="${escapeCategoryHTML(category.id)}">
            Archive
          </button>
          <button type="button" class="category-action-btn delete"
            data-category-delete="${escapeCategoryHTML(category.id)}">
            Delete
          </button>
        `;

      return `
        <div class="category-item ${category.archived ? "archived" : ""}">
          <div class="category-item-info">
            <div class="category-item-icon"
              style="background-color: ${color}22; color: ${color};">
              ${icon}
            </div>

            <div class="category-item-details">
              <h3>${name}</h3>
              <p>${description}</p>

              <div class="category-item-meta">
                <span class="category-type-label">${typeLabel}</span>
                ${
                  category.archived
                    ? '<span class="category-archived-label">Archived</span>'
                    : ""
                }
              </div>
            </div>
          </div>

          <div class="category-item-actions">
            ${actions}
          </div>
        </div>
      `;
    }).join("");

    updateCategorySummary();
  }

  // -----------------------------------------
  // CATEGORY MODAL
  // -----------------------------------------

  function openCategoryModal(category = null) {
    if (!categoryModal || !categoryForm) return;

    categoryForm.reset();
    categoryFormMessage.textContent = "";

    if (category) {
      editingCategoryId = category.id;

      categoryModalTitle.textContent = "Edit Category";
      saveCategoryBtn.textContent = "Update Category";

      categoryName.value = category.name;
      categoryDescription.value = category.description || "";
      categoryType.value = category.type;
      categoryIcon.value = category.icon || "📦";
      categoryColor.value = category.color || "#218c43";
    } else {
      editingCategoryId = null;

      categoryModalTitle.textContent = "Add Category";
      saveCategoryBtn.textContent = "Save Category";

      categoryType.value = "both";
      categoryIcon.value = "📦";
      categoryColor.value = "#218c43";
    }

    categoryModal.hidden = false;
    categoryName.focus();
  }

  function closeModal() {
    if (!categoryModal) return;

    categoryModal.hidden = true;
    editingCategoryId = null;
    categoryFormMessage.textContent = "";
  }

  if (addCategoryBtn) {
    addCategoryBtn.addEventListener("click", () => {
      openCategoryModal();
    });
  }

  if (closeCategoryModal) {
    closeCategoryModal.addEventListener("click", closeModal);
  }

  if (cancelCategoryBtn) {
    cancelCategoryBtn.addEventListener("click", closeModal);
  }

  if (categoryModal) {
    categoryModal.addEventListener("click", event => {
      if (event.target === categoryModal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && categoryModal && !categoryModal.hidden) {
      closeModal();
    }
  });

  // -----------------------------------------
  // CHECK CATEGORY USAGE
  // -----------------------------------------

  function isCategoryUsed(category) {
    if (typeof transactions === "undefined" || !Array.isArray(transactions)) {
      return false;
    }

    return transactions.some(transaction =>
      transaction.category &&
      transaction.category.toLowerCase() === category.name.toLowerCase()
    );
  }

  // -----------------------------------------
  // ADD OR UPDATE CATEGORY
  // -----------------------------------------

  if (categoryForm) {
    categoryForm.addEventListener("submit", event => {
      event.preventDefault();

      const name = categoryName.value.trim();
      const description = categoryDescription.value.trim();
      const type = categoryType.value;
      const icon = categoryIcon.value.trim() || "📦";
      const color = categoryColor.value;

      categoryFormMessage.textContent = "";

      if (!name) {
        categoryFormMessage.textContent = "Enter a category name.";
        return;
      }

      const duplicate = categories.some(category =>
        category.name.toLowerCase() === name.toLowerCase() &&
        category.id !== editingCategoryId
      );

      if (duplicate) {
        categoryFormMessage.textContent =
          "A category with this name already exists.";
        return;
      }

      const existingCategory = categories.find(
        category => category.id === editingCategoryId
      );

      // Renaming a category used by transactions could disconnect
      // historical transactions from their original category.
      if (
        existingCategory &&
        existingCategory.name.toLowerCase() !== name.toLowerCase() &&
        isCategoryUsed(existingCategory)
      ) {
        categoryFormMessage.textContent =
          "This category is already used by transactions. Its name cannot be changed.";
        return;
      }

      if (existingCategory) {
        existingCategory.name = name;
        existingCategory.description = description;
        existingCategory.type = type;
        existingCategory.icon = icon;
        existingCategory.color = color;
      } else {
        categories.push({
          id: window.crypto && crypto.randomUUID
            ? crypto.randomUUID()
            : `cat-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          name,
          description,
          type,
          icon,
          color,
          archived: false
        });
      }

      if (saveCategories()) {
        closeModal();
        renderCategories();
      }
    });
  }

  // -----------------------------------------
  // SEARCH
  // -----------------------------------------

  if (categorySearch) {
    categorySearch.addEventListener("input", renderCategories);
  }

  // -----------------------------------------
  // FILTER BUTTONS
  // -----------------------------------------

  const filterButtons = document.querySelectorAll(".categories-page .filter-btn");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;

      filterButtons.forEach(item => {
        item.classList.toggle("active", item === button);
      });

      renderCategories();
    });
  });

  // -----------------------------------------
  // EDIT, ARCHIVE, RESTORE AND DELETE
  // -----------------------------------------

  if (categoryList) {
    categoryList.addEventListener("click", event => {
      const editButton = event.target.closest("[data-category-edit]");
      const archiveButton = event.target.closest("[data-category-archive]");
      const restoreButton = event.target.closest("[data-category-restore]");
      const deleteButton = event.target.closest("[data-category-delete]");

      if (editButton) {
        const category = categories.find(
          item => item.id === editButton.dataset.categoryEdit
        );

        if (category) {
          openCategoryModal(category);
        }

        return;
      }

      if (archiveButton) {
        const category = categories.find(
          item => item.id === archiveButton.dataset.categoryArchive
        );

        if (!category) return;

        if (!confirm(`Archive "${category.name}"?`)) return;

        category.archived = true;

        if (saveCategories()) {
          renderCategories();
        }

        return;
      }

      if (restoreButton) {
        const category = categories.find(
          item => item.id === restoreButton.dataset.categoryRestore
        );

        if (!category) return;

        category.archived = false;

        if (saveCategories()) {
          renderCategories();
        }

        return;
      }

      if (deleteButton) {
        const category = categories.find(
          item => item.id === deleteButton.dataset.categoryDelete
        );

        if (!category) return;

        if (isCategoryUsed(category)) {
          alert(
            `"${category.name}" is used by existing transactions. ` +
            "It cannot be permanently deleted. Keep it archived instead."
          );
          return;
        }

        if (!confirm(`Permanently delete "${category.name}"?`)) return;

        categories = categories.filter(
          item => item.id !== category.id
        );

        if (saveCategories()) {
          renderCategories();
        }
      }
    });
  }

  // INITIALIZE CATEGORIES PAGE
  renderCategories();

})();

// BACK TO TOP BUTTON
const backToTopButton = document.createElement("button");

backToTopButton.className = "back-to-top";
backToTopButton.innerHTML = "↑";
backToTopButton.setAttribute("aria-label", "Back to top");

document.body.appendChild(backToTopButton);

// Show button after scrolling down
window.addEventListener("scroll", function () {
  if (window.scrollY > 300) {
    backToTopButton.classList.add("show");
  } else {
    backToTopButton.classList.remove("show");
  }
});

// Smoothly return to the top
backToTopButton.addEventListener("click", function () {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});


/* =========================================
   PERSONAL EXPENSES FUNCTIONALITY
========================================= */

(function () {
    const STORAGE_KEY = "roomieExpenses";
    const CATEGORY_KEY = "roomieCategories";

    const page = document.querySelector(".pe-app-container");

    // Do not run this functionality on other pages.
    if (!page) return;

    const elements = {
        addButton: document.getElementById("peAddExpenseBtn"),
        emptyAddButton: document.getElementById("peEmptyAddBtn"),
        modal: document.getElementById("peExpenseModal"),
        closeModal: document.getElementById("peCloseModal"),
        cancelModal: document.getElementById("peCancelModal"),
        form: document.getElementById("peExpenseForm"),
        modalTitle: document.getElementById("peModalTitle"),
        description: document.getElementById("peDescription"),
        amount: document.getElementById("peAmount"),
        category: document.getElementById("peCategory"),
        date: document.getElementById("peDate"),
        paymentMethod: document.getElementById("pePaymentMethod"),
        notes: document.getElementById("peNotes"),
        message: document.getElementById("peFormMessage"),
        saveButton: document.getElementById("peSaveExpenseBtn"),
        search: document.getElementById("peSearchInput"),
        categoryFilter: document.getElementById("peCategoryFilter"),
        dateFilter: document.getElementById("peDateFilter"),
        clearFilters: document.getElementById("peClearFilters"),
        tableBody: document.getElementById("peExpenseTableBody"),
        emptyState: document.getElementById("peEmptyState"),
        showingCount: document.getElementById("peShowingCount"),
        totalExpenses: document.getElementById("peTotalExpenses"),
        monthlyExpenses: document.getElementById("peMonthlyExpenses"),
        transactionCount: document.getElementById("peTransactionCount"),
        averageExpense: document.getElementById("peAverageExpense")
    };

    let expenses = loadExpenses();
    let editingExpenseId = null;

    // -------------------------------------
    // STORAGE
    // -------------------------------------

    function loadExpenses() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (Array.isArray(saved)) {
                return saved;
            }
        } catch (error) {
            console.error("Could not load expenses:", error);
        }

        return [];
    }

    function saveExpenses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
        return true;
    } catch (error) {
        console.error("Could not save expenses:", error);
        alert("Your expense could not be saved. Please check your browser storage.");
        return false;
    }
}

    function loadCategories() {
        try {
            const saved = JSON.parse(localStorage.getItem(CATEGORY_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.error("Could not load categories:", error);
            return [];
        }
    }

    // -------------------------------------
    // HELPERS
    // -------------------------------------

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function formatMoney(amount) {
        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: "KES",
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);
    }

    function getToday() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(dateString) {
        if (!dateString) return "—";

        const date = new Date(dateString + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function createId() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return window.crypto.randomUUID();
        }

        return "expense-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    }

    function getPersonalCategories() {
        return loadCategories().filter(category => {
            const type = String(category.type || "").toLowerCase();

            return category.archived !== true &&
                (type === "personal" || type === "both");
        });
    }

    // -------------------------------------
    // CATEGORY DROPDOWNS
    // -------------------------------------

    function renderCategories() {
        const categories = getPersonalCategories();

        const previousFormValue = elements.category.value;
        const previousFilterValue = elements.categoryFilter.value;

        elements.category.innerHTML =
            '<option value="">Select Category</option>';

        elements.categoryFilter.innerHTML =
            '<option value="all">All Categories</option>';

        categories.forEach(category => {
            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            elements.category.appendChild(option);

            const filterOption = document.createElement("option");

            filterOption.value = category.id;
            filterOption.textContent = category.name;

            elements.categoryFilter.appendChild(filterOption);
        });

        if (categories.some(category => category.id === previousFormValue)) {
            elements.category.value = previousFormValue;
        }

        if (
            previousFilterValue === "all" ||
            categories.some(category => category.id === previousFilterValue)
        ) {
            elements.categoryFilter.value = previousFilterValue;
        }
    }

    function getCategoryName(categoryId) {
        const category = loadCategories().find(item =>
            item.id === categoryId
        );

        return category ? category.name : "Unavailable Category";
    }

    // -------------------------------------
    // MODAL
    // -------------------------------------

    function openModal(expense = null) {
        editingExpenseId = expense ? expense.id : null;

        elements.form.reset();
        elements.message.textContent = "";

        renderCategories();

        elements.modalTitle.textContent = expense
            ? "Edit Personal Expense"
            : "Add Personal Expense";

        elements.saveButton.textContent = expense
            ? "Update Expense"
            : "Save Expense";

        elements.date.value = expense ? expense.date : getToday();

        if (expense) {
            elements.description.value = expense.description;
            elements.amount.value = expense.amount;
            elements.category.value = expense.categoryId;
            elements.paymentMethod.value = expense.paymentMethod;
            elements.notes.value = expense.notes || "";
        }

        elements.modal.classList.add("active");
        elements.description.focus();
    }

    function closeModal() {
        elements.modal.classList.remove("active");
        elements.form.reset();
        elements.message.textContent = "";
        editingExpenseId = null;
    }

    // -------------------------------------
    // ADD / UPDATE EXPENSE
    // -------------------------------------

    function handleFormSubmit(event) {
        event.preventDefault();

        const description = elements.description.value.trim();
        const amount = Number(elements.amount.value);
        const categoryId = elements.category.value;
        const date = elements.date.value;
        const paymentMethod = elements.paymentMethod.value;
        const notes = elements.notes.value.trim();

        if (!description || description.length > 80) {
            elements.message.textContent =
                "Enter a valid expense description.";
            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            elements.message.textContent =
                "Enter an amount greater than zero.";
            return;
        }

        const selectedCategory = getPersonalCategories().find(category =>
            category.id === categoryId
        );

        if (!selectedCategory) {
            elements.message.textContent =
                "Please select an available personal category.";
            return;
        }

        if (!date || date > getToday()) {
            elements.message.textContent =
                "Please select a valid expense date.";
            return;
        }

        if (!paymentMethod) {
            elements.message.textContent =
                "Please select a payment method.";
            return;
        }

        const existingExpense = editingExpenseId
            ? expenses.find(item => item.id === editingExpenseId)
            : null;

        const expense = {
            id: editingExpenseId || createId(),
            type: "personal",
            description,
            amount,
            categoryId,
            date,
            paymentMethod,
            notes,
            createdAt: existingExpense?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (editingExpenseId) {
            expenses = expenses.map(item =>
                item.id === editingExpenseId
                    ? expense
                    : item
            );
        } else {
            expenses.push(expense);
        }

        if (saveExpenses()) {
        closeModal();
        renderExpenses();
        }
    }

    // -------------------------------------
    // FILTERING
    // -------------------------------------

    function getFilteredExpenses() {
        const searchTerm = elements.search.value.trim().toLowerCase();
        const categoryValue = elements.categoryFilter.value;
        const dateValue = elements.dateFilter.value;

        const today = getToday();
        const now = new Date();

        const firstDayOfMonth =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

        const weekStart =
            `${sevenDaysAgo.getFullYear()}-${String(sevenDaysAgo.getMonth() + 1).padStart(2, "0")}-${String(sevenDaysAgo.getDate()).padStart(2, "0")}`;

        return expenses
            .filter(expense => expense.type === "personal")
            .filter(expense => {
                const categoryName = getCategoryName(expense.categoryId);

                const matchesSearch =
                    expense.description.toLowerCase().includes(searchTerm) ||
                    categoryName.toLowerCase().includes(searchTerm) ||
                    (expense.notes || "").toLowerCase().includes(searchTerm);

                const matchesCategory =
                    categoryValue === "all" ||
                    expense.categoryId === categoryValue;

                let matchesDate = true;

                if (dateValue === "today") {
                    matchesDate = expense.date === today;
                } else if (dateValue === "week") {
                    matchesDate =
                        expense.date >= weekStart &&
                        expense.date <= today;
                } else if (dateValue === "month") {
                    matchesDate =
                        expense.date >= firstDayOfMonth &&
                        expense.date <= today;
                }

                return matchesSearch && matchesCategory && matchesDate;
            })
            .sort((a, b) => {
                return b.date.localeCompare(a.date) ||
                    String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
            });
    }

    // -------------------------------------
    // SUMMARY CARDS
    // -------------------------------------

    function renderSummary() {
        const personalExpenses = expenses.filter(expense =>
            expense.type === "personal"
        );

        const total = personalExpenses.reduce(
            (sum, expense) => sum + Number(expense.amount || 0),
            0
        );

        const currentMonth = getToday().slice(0, 7);

        const monthlyTotal = personalExpenses
            .filter(expense => expense.date.startsWith(currentMonth))
            .reduce(
                (sum, expense) => sum + Number(expense.amount || 0),
                0
            );

        const count = personalExpenses.length;

        const average = count > 0 ? total / count : 0;

        elements.totalExpenses.textContent = formatMoney(total);
        elements.monthlyExpenses.textContent = formatMoney(monthlyTotal);
        elements.transactionCount.textContent = count;
        elements.averageExpense.textContent = formatMoney(average);
    }

    // -------------------------------------
    // EXPENSE TABLE
    // -------------------------------------

    function renderExpenses() {
        renderCategories();
        renderSummary();

        const filteredExpenses = getFilteredExpenses();

        elements.tableBody.innerHTML = "";

        if (filteredExpenses.length === 0) {
            elements.emptyState.classList.add("visible");
        } else {
            elements.emptyState.classList.remove("visible");

            filteredExpenses.forEach(expense => {
                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>
                        <span class="pe-expense-description">
                            ${escapeHTML(expense.description)}
                        </span>
                        ${expense.notes ? `
                            <span class="pe-expense-notes">
                                ${escapeHTML(expense.notes)}
                            </span>
                        ` : ""}
                    </td>

                    <td>
                        <span class="pe-category-label">
                            ${escapeHTML(getCategoryName(expense.categoryId))}
                        </span>
                    </td>

                    <td>${formatDate(expense.date)}</td>

                    <td>${escapeHTML(expense.paymentMethod)}</td>

                    <td>
                        <span class="pe-expense-amount">
                            ${formatMoney(expense.amount)}
                        </span>
                    </td>

                    <td>
                        <div class="pe-action-buttons">
                            <button
                                type="button"
                                class="pe-action-btn"
                                data-action="edit"
                                data-id="${escapeHTML(expense.id)}"
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                class="pe-action-btn pe-delete-btn"
                                data-action="delete"
                                data-id="${escapeHTML(expense.id)}"
                            >
                                Delete
                            </button>
                        </div>
                    </td>
                `;

                elements.tableBody.appendChild(row);
            });
        }

        elements.showingCount.textContent =
            `Showing ${filteredExpenses.length} of ${expenses.filter(item => item.type === "personal").length} expenses`;
    }

    // -------------------------------------
    // EDIT / DELETE ACTIONS
    // -------------------------------------

    function handleTableAction(event) {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const expenseId = button.dataset.id;
        const action = button.dataset.action;

        const expense = expenses.find(item =>
            item.id === expenseId && item.type === "personal"
        );

        if (!expense) return;

        if (action === "edit") {
            openModal(expense);
        }

        if (action === "delete") {
            const confirmed = confirm(
                `Are you sure you want to delete "${expense.description}"?`
            );

            if (!confirmed) return;

            expenses = expenses.filter(item =>
                item.id !== expenseId
            );

            saveExpenses();
            renderExpenses();
        }
    }

    // -------------------------------------
    // EVENT LISTENERS
    // -------------------------------------

    elements.addButton.addEventListener("click", () => openModal());
    elements.emptyAddButton.addEventListener("click", () => openModal());

    elements.closeModal.addEventListener("click", closeModal);
    elements.cancelModal.addEventListener("click", closeModal);

    elements.modal.addEventListener("click", event => {
        if (event.target === elements.modal) {
            closeModal();
        }
    });

    elements.form.addEventListener("submit", handleFormSubmit);
    elements.tableBody.addEventListener("click", handleTableAction);

    elements.search.addEventListener("input", renderExpenses);
    elements.categoryFilter.addEventListener("change", renderExpenses);
    elements.dateFilter.addEventListener("change", renderExpenses);

    elements.clearFilters.addEventListener("click", () => {
        elements.search.value = "";
        elements.categoryFilter.value = "all";
        elements.dateFilter.value = "all";

        renderExpenses();
    });

    // Refresh the category options if categories change in another tab.
    window.addEventListener("storage", event => {
        if (event.key === CATEGORY_KEY || event.key === STORAGE_KEY) {
            expenses = loadExpenses();
            renderExpenses();
        }
    });

    // -------------------------------------
    // INITIALISE PAGE
    // -------------------------------------

    renderExpenses();

})();


/* =========================================
   ROOMIEBUDGET - HOUSEHOLDS & ROOMMATES
========================================= */
(function () {
    const HOUSEHOLDS_KEY = "roomieHouseholds";
    const ROOMMATES_KEY = "roomieRoommates";
    const SELECTED_HOUSEHOLD_KEY = "roomieSelectedHousehold";

    // Only run this functionality on households.html.
    if (!document.querySelector(".hh-app-container")) return;

    // --------------------------------
    // ELEMENT REFERENCES
    // --------------------------------
    const el = {
        totalRoommates: document.getElementById("hhTotalRoommates"),
        activeMembers: document.getElementById("hhActiveMembers"),
        totalHouseholds: document.getElementById("hhTotalHouseholds"),
        activeHouseholds: document.getElementById("hhActiveHouseholds"),
        householdSelector: document.getElementById("hhHouseholdSelector"),

        noHouseholdSelected: document.getElementById("hhNoHouseholdSelected"),
        selectedDetails: document.getElementById("hhSelectedDetails"),
        selectedName: document.getElementById("hhSelectedName"),
        selectedLocation: document.getElementById("hhSelectedLocation"),
        selectedStatus: document.getElementById("hhSelectedStatus"),
        selectedRoom: document.getElementById("hhSelectedRoom"),
        selectedRoommates: document.getElementById("hhSelectedRoommates"),
        selectedActiveMembers: document.getElementById("hhSelectedActiveMembers"),
        selectedDate: document.getElementById("hhSelectedDate"),

        viewSelectedBtn: document.getElementById("hhViewSelectedBtn"),
        editSelectedBtn: document.getElementById("hhEditSelectedBtn"),
        archiveSelectedBtn: document.getElementById("hhArchiveSelectedBtn"),

        householdSearch: document.getElementById("hhHouseholdSearch"),
        householdStatusFilter: document.getElementById("hhHouseholdStatusFilter"),
        householdList: document.getElementById("hhHouseholdList"),
        householdEmpty: document.getElementById("hhHouseholdEmpty"),

        roommateSearch: document.getElementById("hhRoommateSearch"),
        roommateStatusFilter: document.getElementById("hhRoommateStatusFilter"),
        roommateTableBody: document.getElementById("hhRoommateTableBody"),
        roommateEmpty: document.getElementById("hhRoommateEmpty"),
        roommateCount: document.getElementById("hhRoommateCount"),
        roommateSubtitle: document.getElementById("hhRoommatePanelSubtitle"),

        addHouseholdBtn: document.getElementById("hhAddHouseholdBtn"),
        panelAddHouseholdBtn: document.getElementById("hhPanelAddHouseholdBtn"),
        emptyCreateBtn: document.getElementById("hhEmptyCreateBtn"),
        listCreateBtn: document.getElementById("hhListCreateBtn"),

        addRoommateBtn: document.getElementById("hhAddRoommateBtn"),
        emptyAddRoommateBtn: document.getElementById("hhEmptyAddRoommateBtn"),

        householdModal: document.getElementById("hhHouseholdModal"),
        householdForm: document.getElementById("hhHouseholdForm"),
        householdModalTitle: document.getElementById("hhHouseholdModalTitle"),
        householdName: document.getElementById("hhHouseholdName"),
        roomNumber: document.getElementById("hhRoomNumber"),
        householdLocation: document.getElementById("hhHouseholdLocation"),
        householdStatus: document.getElementById("hhHouseholdStatus"),
        householdFormMessage: document.getElementById("hhHouseholdFormMessage"),
        saveHouseholdBtn: document.getElementById("hhSaveHousehold"),

        roommateModal: document.getElementById("hhRoommateModal"),
        roommateForm: document.getElementById("hhRoommateForm"),
        roommateModalTitle: document.getElementById("hhRoommateModalTitle"),
        roommateName: document.getElementById("hhRoommateName"),
        roommateEmail: document.getElementById("hhRoommateEmail"),
        roommatePhone: document.getElementById("hhRoommatePhone"),
        roommateStatus: document.getElementById("hhRoommateStatus"),
        roommateFormMessage: document.getElementById("hhRoommateFormMessage"),
        saveRoommateBtn: document.getElementById("hhSaveRoommate"),

        detailsModal: document.getElementById("hhDetailsModal"),
        detailsTitle: document.getElementById("hhDetailsTitle"),
        detailsSubtitle: document.getElementById("hhDetailsSubtitle"),
        detailsContent: document.getElementById("hhDetailsContent")
    };

    // ----------------------------
    // APPLICATION STATE
    // ----------------------------
    let households = loadData(HOUSEHOLDS_KEY);
    let roommates = loadData(ROOMMATES_KEY);
    let selectedHouseholdId = localStorage.getItem(SELECTED_HOUSEHOLD_KEY) || "";
    let editingHouseholdId = null;
    let editingRoommateId = null;

    // ----------------------------
    // STORAGE FUNCTIONS
    // ----------------------------
    function loadData(key) {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.error(`Could not load ${key}:`, error);
            return [];
        }
    }

    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Could not save ${key}:`, error);
            alert("Your changes could not be saved. Check your browser storage.");
            return false;
        }
    }

    function saveSelectedHousehold() {
        try {
            if (selectedHouseholdId) {
                localStorage.setItem(SELECTED_HOUSEHOLD_KEY, selectedHouseholdId
                );
            } else {
                localStorage.removeItem(SELECTED_HOUSEHOLD_KEY);
            }
        } catch (error) {
            console.error("Could not save selected household:", error);
        }
    }

    // --------------------------
    // GENERAL HELPERS
    // --------------------------
    function createId() {
        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {
            return window.crypto.randomUUID();
        }

        return "hh-" + Date.now() + "-" +
            Math.random().toString(16).slice(2);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function formatDate(dateString) {
        if (!dateString) return "—";

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function getSelectedHousehold() {
        return households.find(
            household => household.id === selectedHouseholdId
        ) || null;
    }

    function getHouseholdRoommates(householdId) {
        return roommates.filter(
            roommate => roommate.householdId === householdId
        );
    }

    function getActiveRoommates(householdId) {
        return getHouseholdRoommates(householdId).filter(
            roommate => roommate.status === "active"
        );
    }

    function showModal(modal) {
        modal.classList.add("active");
    }

    function hideModal(modal) {
        modal.classList.remove("active");
    }

    // -------------------------
    // OVERVIEW SUMMARY
    // -------------------------
    function renderOverview() {
        const activeHouseholdIds = new Set(
            households
                .filter(household => household.status === "active")
                .map(household => household.id)
        );

        const activeMembers = roommates.filter(roommate =>
            roommate.status === "active" &&
            activeHouseholdIds.has(roommate.householdId)
        );

        el.totalRoommates.textContent = roommates.length;
        el.activeMembers.textContent = activeMembers.length;
        el.totalHouseholds.textContent = households.length;

        el.activeHouseholds.textContent = households.filter(
            household => household.status === "active"
        ).length;
    }

    // --------------------------
    // HOUSEHOLD SELECTOR
    // --------------------------
    function renderHouseholdSelector() {
        const previousValue = selectedHouseholdId;

        el.householdSelector.innerHTML = '<option value="">Select a household</option>';

        const sortedHouseholds = [...households].sort((a, b) =>
            String(b.createdAt || "").localeCompare(
                String(a.createdAt || "")
            )
        );

        sortedHouseholds.forEach(household => {
            const option = document.createElement("option");

            option.value = household.id;
            option.textContent = `${household.name} — Room ${household.roomNumber}` + (household.status === "archived" ? " (Archived)" : "");

            el.householdSelector.appendChild(option);
        });

        if (households.some(item => item.id === previousValue)) {
            selectedHouseholdId = previousValue;
        } else {
            const firstActive = households.find(
                household => household.status === "active"
            );

            selectedHouseholdId = firstActive?.id || households[0]?.id || "";
        }

        el.householdSelector.value = selectedHouseholdId;
        saveSelectedHousehold();
    }

    // ---------------------------------
    // SELECTED HOUSEHOLD SUMMARY
    // ---------------------------------
    function renderSelectedHousehold() {
        const household = getSelectedHousehold();

        if (!household) {
            el.noHouseholdSelected.hidden = false;
            el.selectedDetails.hidden = true;

            el.addRoommateBtn.disabled = true;
            el.roommateSubtitle.textContent =
                "Select a household to view its roommates.";

            renderRoommates();
            return;
        }

        el.noHouseholdSelected.hidden = true;
        el.selectedDetails.hidden = false;

        const householdMembers = getHouseholdRoommates(household.id);
        const activeMembers = getActiveRoommates(household.id);

        el.selectedName.textContent = household.name;
        el.selectedLocation.textContent = household.location;
        el.selectedRoom.textContent = household.roomNumber;
        el.selectedRoommates.textContent = householdMembers.length;
        el.selectedActiveMembers.textContent = activeMembers.length;
        el.selectedDate.textContent = formatDate(household.createdAt);

        el.selectedStatus.textContent = household.status === "active" ? "Active" : "Archived";
        el.selectedStatus.className = `hh-status-badge ${household.status}`;
        el.addRoommateBtn.disabled = household.status !== "active";
        el.roommateSubtitle.textContent = household.status === "active"
                ? `Roommates in ${household.name}.`
                : "This household is archived. You can view its existing roommates.";

        el.archiveSelectedBtn.textContent = household.status === "archived"
                ? "Already Archived"
                : "Archive Household";

        el.archiveSelectedBtn.disabled = household.status === "archived";

        renderRoommates();
    }

    // -----------------------
    // HOUSEHOLD LIST
    // -----------------------
    function renderHouseholds() {
        const searchTerm =
            el.householdSearch.value.trim().toLowerCase();

        const statusFilter = el.householdStatusFilter.value;
        const filteredHouseholds = households
            .filter(household => {
                const matchesSearch = household.name.toLowerCase().includes(searchTerm) ||
                    household.roomNumber.toLowerCase().includes(searchTerm) ||
                    household.location.toLowerCase().includes(searchTerm);

                const matchesStatus = statusFilter === "all" || household.status === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) =>
                String(b.createdAt || "").localeCompare(
                    String(a.createdAt || "")
                )
            );

        el.householdList.innerHTML = "";

        if (filteredHouseholds.length === 0) {
            el.householdEmpty.classList.add("visible");
            return;
        }

        el.householdEmpty.classList.remove("visible");

        filteredHouseholds.forEach(household => {
            const memberCount = getHouseholdRoommates(household.id).length;

            const item = document.createElement("article");

            item.className = "hh-household-item" + (household.id === selectedHouseholdId ? " selected" : "");

            item.innerHTML = `
                <div class="hh-household-item-top">
                    <div>
                        <h3>${escapeHTML(household.name)}</h3>
                        <p>
                            ${escapeHTML(household.location)}
                        </p>
                    </div>

                    <span class="hh-status-badge ${household.status}">
                        ${household.status === "active" ? "Active" : "Archived"}
                    </span>
                </div>

                <div class="hh-household-item-meta">
                    <span>Room: ${escapeHTML(household.roomNumber)}</span>
                    <span>${memberCount} roommate(s)</span>
                    <span>Created: ${formatDate(household.createdAt)}</span>
                </div>

                <div class="hh-household-item-actions">
                    <button type="button" class="hh-item-action" data-action="select" data-id="${escapeHTML(household.id)}">
                        Select
                    </button>

                    <button type="button" class="hh-item-action" data-action="view" data-id="${escapeHTML(household.id)}">
                        View
                    </button>

                    <button type="button"                        class="hh-item-action" data-action="edit" data-id="${escapeHTML(household.id)}" >
                        Edit
                    </button>

                    ${
                        household.status === "active"
                            ? `
                                <button type="button" class="hh-item-action archive" data-action="archive" data-id="${escapeHTML(household.id)}">
                                    Archive
                                </button>
                            `
                            : ""
                    }
                </div>
            `;

            el.householdList.appendChild(item);
        });
    }

    // --------------------
    // ROOMMATE LIST
    // --------------------

    function renderRoommates() {
        const household = getSelectedHousehold();

        el.roommateTableBody.innerHTML = "";

        if (!household) {
            el.roommateEmpty.classList.add("visible");
            el.roommateCount.textContent = "Showing 0 roommates";
            return;
        }

        const searchTerm = el.roommateSearch.value.trim().toLowerCase();
        const statusFilter = el.roommateStatusFilter.value;
        const householdMembers = getHouseholdRoommates(household.id);
        const filteredRoommates = householdMembers
            .filter(roommate => {
                const matchesSearch =
                    roommate.fullName.toLowerCase().includes(searchTerm) ||
                    (roommate.email || "").toLowerCase().includes(searchTerm) ||
                    (roommate.phone || "").toLowerCase().includes(searchTerm);

                const matchesStatus = statusFilter === "all" || roommate.status === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) =>
                a.fullName.localeCompare(b.fullName)
            );

        if (filteredRoommates.length === 0) {
            el.roommateEmpty.classList.add("visible");
        } else {
            el.roommateEmpty.classList.remove("visible");

            filteredRoommates.forEach(roommate => {
                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>
                        <span class="hh-roommate-name">
                            ${escapeHTML(roommate.fullName)}
                        </span>

                        <span class="hh-roommate-email">
                            ${escapeHTML(roommate.email || "No email provided")}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(roommate.phone || "—")}
                    </td>

                    <td>
                        <span class="hh-member-status ${roommate.status}">
                            ${roommate.status === "active" ? "Active" : "Inactive"}
                        </span>
                    </td>

                    <td>
                        <div class="hh-roommate-actions">

                            <button type="button" class="hh-item-action" data-action="view" data-id="${escapeHTML(roommate.id)}" >
                                View
                            </button>

                            <button type="button" class="hh-item-action"data-action="edit" data-id="${escapeHTML(roommate.id)}">
                                Edit
                            </button>

                        </div>
                    </td>
                `;

                el.roommateTableBody.appendChild(row);
            });
        }

        el.roommateCount.textContent =
            `Showing ${filteredRoommates.length} of ${householdMembers.length} roommates`;
    }

    // ----------------------------
    // RENDER EVERYTHING
    // ----------------------------
    function renderAll() {
        renderOverview();
        renderHouseholdSelector();
        renderHouseholds();
        renderSelectedHousehold();
    }

    // --------------------------
    // HOUSEHOLD MODAL
    // --------------------------

    function openHouseholdModal(household = null) {
        editingHouseholdId = household ? household.id : null;

        el.householdForm.reset();
        el.householdFormMessage.textContent = "";

        el.householdModalTitle.textContent =
            household ? "Edit Household" : "Create Household";

        el.saveHouseholdBtn.textContent =
            household ? "Save Changes" : "Create Household";

        if (household) {
            el.householdName.value = household.name;
            el.roomNumber.value = household.roomNumber;
            el.householdLocation.value = household.location;
            el.householdStatus.value = household.status;
        } else {
            el.householdStatus.value = "active";
        }

        showModal(el.householdModal);
        el.householdName.focus();
    }

    function closeHouseholdModal() {
        hideModal(el.householdModal);
        el.householdForm.reset();
        el.householdFormMessage.textContent = "";
        editingHouseholdId = null;
    }

    // -----------------------------------------
    // CREATE / UPDATE HOUSEHOLD
    // -----------------------------------------

    el.householdForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = el.householdName.value.trim();
        const roomNumber = el.roomNumber.value.trim();
        const location = el.householdLocation.value.trim();
        const status = el.householdStatus.value;

        if (!name || !roomNumber || !location) {
            el.householdFormMessage.textContent =
                "Please complete all required fields.";
            return;
        }

        const existingHousehold = editingHouseholdId
            ? households.find(item => item.id === editingHouseholdId)
            : null;

        const household = {
            id: editingHouseholdId || createId(),
            name,
            roomNumber,
            location,
            status,
            createdAt:
                existingHousehold?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        let updatedHouseholds;

        if (editingHouseholdId) {
            updatedHouseholds = households.map(item =>
                item.id === editingHouseholdId ? household : item
            );
        } else {
            updatedHouseholds = [...households, household];
        }

        if (!saveData(HOUSEHOLDS_KEY, updatedHouseholds)) return;

        households = updatedHouseholds;
        selectedHouseholdId = household.id;

        saveSelectedHousehold();
        closeHouseholdModal();
        renderAll();
    });

    // -----------------------------------------
    // ROOMMATE MODAL
    // -----------------------------------------

    function openRoommateModal(roommate = null) {
        const household = getSelectedHousehold();

        if (!household) {
            alert("Select a household first.");
            return;
        }

        if (!roommate && household.status !== "active") {
            alert("You cannot add roommates to an archived household.");
            return;
        }

        editingRoommateId = roommate ? roommate.id : null;

        el.roommateForm.reset();
        el.roommateFormMessage.textContent = "";

        el.roommateModalTitle.textContent =
            roommate ? "Edit Roommate" : "Add Roommate";

        el.saveRoommateBtn.textContent =
            roommate ? "Save Changes" : "Add Roommate";

        if (roommate) {
            el.roommateName.value = roommate.fullName;
            el.roommateEmail.value = roommate.email || "";
            el.roommatePhone.value = roommate.phone || "";
            el.roommateStatus.value = roommate.status;
        } else {
            el.roommateStatus.value = "active";
        }

        showModal(el.roommateModal);
        el.roommateName.focus();
    }

    function closeRoommateModal() {
        hideModal(el.roommateModal);
        el.roommateForm.reset();
        el.roommateFormMessage.textContent = "";
        editingRoommateId = null;
    }

    // -----------------------------------------
    // CREATE / UPDATE ROOMMATE
    // -----------------------------------------

    el.roommateForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const household = getSelectedHousehold();

        if (!household) {
            el.roommateFormMessage.textContent =
                "Select a household first.";
            return;
        }

        if (household.status !== "active" && !editingRoommateId) {
            el.roommateFormMessage.textContent =
                "This household is archived.";
            return;
        }

        const fullName = el.roommateName.value.trim();
        const email = el.roommateEmail.value.trim();
        const phone = el.roommatePhone.value.trim();
        const status = el.roommateStatus.value;

        if (!fullName) {
            el.roommateFormMessage.textContent =
                "Please enter the roommate's full name.";
            return;
        }

        const existingRoommate = editingRoommateId
            ? roommates.find(item => item.id === editingRoommateId)
            : null;

        if (
            existingRoommate &&
            existingRoommate.householdId !== household.id
        ) {
            el.roommateFormMessage.textContent =
                "This roommate does not belong to the selected household.";
            return;
        }

        const roommate = {
            id: editingRoommateId || createId(),
            householdId: household.id,
            fullName,
            email,
            phone,
            status,
            createdAt:
                existingRoommate?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        let updatedRoommates;

        if (editingRoommateId) {
            updatedRoommates = roommates.map(item =>
                item.id === editingRoommateId ? roommate : item
            );
        } else {
            updatedRoommates = [...roommates, roommate];
        }

        if (!saveData(ROOMMATES_KEY, updatedRoommates)) return;

        roommates = updatedRoommates;
        closeRoommateModal();
        renderAll();
    });

    // -----------------------------------------
    // VIEW DETAILS
    // -----------------------------------------

    function openDetailsModal(title, subtitle, details) {
        el.detailsTitle.textContent = title;
        el.detailsSubtitle.textContent = subtitle;

        el.detailsContent.innerHTML = details.map(detail => `
            <div class="hh-detail-item">
                <span>${escapeHTML(detail.label)}</span>
                <strong>${escapeHTML(detail.value || "—")}</strong>
            </div>
        `).join("");

        showModal(el.detailsModal);
    }

    function viewHousehold(household) {
        const members = getHouseholdRoommates(household.id);

        openDetailsModal(
            household.name,
            "Household information",
            [
                { label: "Apartment / Hostel", value: household.name },
                { label: "Room Number", value: household.roomNumber },
                { label: "Location", value: household.location },
                { label: "Status", value: household.status },
                { label: "Total Roommates", value: members.length },
                {
                    label: "Active Members",
                    value: members.filter(member => member.status === "active").length
                },
                { label: "Date Created", value: formatDate(household.createdAt) },
                { label: "Last Updated", value: formatDate(household.updatedAt) }
            ]
        );
    }

    function viewRoommate(roommate) {
        const household = households.find(
            item => item.id === roommate.householdId
        );

        openDetailsModal(
            roommate.fullName,
            "Roommate information",
            [
                { label: "Full Name", value: roommate.fullName },
                { label: "Email Address", value: roommate.email },
                { label: "Phone Number", value: roommate.phone },
                {
                    label: "Household",
                    value: household
                        ? `${household.name} — Room ${household.roomNumber}`
                        : "Household unavailable"
                },
                { label: "Membership Status", value: roommate.status },
                { label: "Date Added", value: formatDate(roommate.createdAt) },
                { label: "Last Updated", value: formatDate(roommate.updatedAt) }
            ]
        );
    }

    // -----------------------------------------
    // ARCHIVE HOUSEHOLD
    // -----------------------------------------

    function archiveHousehold(householdId) {
        const household = households.find(
            item => item.id === householdId
        );

        if (!household || household.status === "archived") return;

        const confirmed = confirm(
            `Archive "${household.name}"?\n\n` +
            "Its roommates and existing records will be preserved. " +
            "You will not be able to add new roommates to it."
        );

        if (!confirmed) return;

        const updatedHouseholds = households.map(item =>
            item.id === householdId
                ? {
                    ...item,
                    status: "archived",
                    updatedAt: new Date().toISOString()
                }
                : item
        );

        if (!saveData(HOUSEHOLDS_KEY, updatedHouseholds)) return;

        households = updatedHouseholds;
        renderAll();
    }

    // -----------------------------------------
    // HOUSEHOLD LIST ACTIONS
    // -----------------------------------------

    el.householdList.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const householdId = button.dataset.id;
        const action = button.dataset.action;

        const household = households.find(
            item => item.id === householdId
        );

        if (!household) return;

        if (action === "select") {
            selectedHouseholdId = household.id;
            saveSelectedHousehold();
            renderAll();
        }

        if (action === "view") {
            viewHousehold(household);
        }

        if (action === "edit") {
            openHouseholdModal(household);
        }

        if (action === "archive") {
            archiveHousehold(household.id);
        }
    });

    // -----------------------------------------
    // ROOMMATE TABLE ACTIONS
    // -----------------------------------------

    el.roommateTableBody.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const roommateId = button.dataset.id;
        const action = button.dataset.action;

        const roommate = roommates.find(
            item => item.id === roommateId
        );

        if (!roommate) return;

        if (action === "view") {
            viewRoommate(roommate);
        }

        if (action === "edit") {
            openRoommateModal(roommate);
        }
    });

    // -----------------------------------------
    // SELECTED HOUSEHOLD ACTIONS
    // -----------------------------------------

    el.viewSelectedBtn.addEventListener("click", function () {
        const household = getSelectedHousehold();
        if (household) viewHousehold(household);
    });

    el.editSelectedBtn.addEventListener("click", function () {
        const household = getSelectedHousehold();
        if (household) openHouseholdModal(household);
    });

    el.archiveSelectedBtn.addEventListener("click", function () {
        if (selectedHouseholdId) {
            archiveHousehold(selectedHouseholdId);
        }
    });

    // -----------------------------------------
    // BUTTON EVENTS
    // -----------------------------------------

    el.addHouseholdBtn.addEventListener("click", () => {
        openHouseholdModal();
    });

    el.panelAddHouseholdBtn.addEventListener("click", () => {
        openHouseholdModal();
    });

    el.emptyCreateBtn.addEventListener("click", () => {
        openHouseholdModal();
    });

    el.listCreateBtn.addEventListener("click", () => {
        openHouseholdModal();
    });

    el.addRoommateBtn.addEventListener("click", () => {
        openRoommateModal();
    });

    el.emptyAddRoommateBtn.addEventListener("click", () => {
        openRoommateModal();
    });

    // -----------------------------------------
    // SELECTOR AND FILTER EVENTS
    // -----------------------------------------

    el.householdSelector.addEventListener("change", function () {
        selectedHouseholdId = this.value;
        saveSelectedHousehold();
        renderAll();
    });

    el.householdSearch.addEventListener("input", renderHouseholds);

    el.householdStatusFilter.addEventListener("change", renderHouseholds);

    el.roommateSearch.addEventListener("input", renderRoommates);

    el.roommateStatusFilter.addEventListener("change", renderRoommates);

    // -----------------------------------------
    // MODAL CLOSE EVENTS
    // -----------------------------------------

    document.getElementById("hhCloseHouseholdModal")
        .addEventListener("click", closeHouseholdModal);

    document.getElementById("hhCancelHousehold")
        .addEventListener("click", closeHouseholdModal);

    document.getElementById("hhCloseRoommateModal")
        .addEventListener("click", closeRoommateModal);

    document.getElementById("hhCancelRoommate")
        .addEventListener("click", closeRoommateModal);

    document.getElementById("hhCloseDetailsModal")
        .addEventListener("click", () => hideModal(el.detailsModal));

    document.getElementById("hhCloseDetailsBtn")
        .addEventListener("click", () => hideModal(el.detailsModal));

    // Close a modal when clicking outside its content.
    [el.householdModal, el.roommateModal, el.detailsModal]
        .forEach(modal => {
            modal.addEventListener("click", function (event) {
                if (event.target !== modal) return;

                hideModal(modal);
            });
        });

    // Close open modals with Escape.
    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;

        [el.householdModal, el.roommateModal, el.detailsModal]
            .forEach(hideModal);
    });

    // -----------------------------------------
    // SYNC CHANGES BETWEEN BROWSER TABS
    // -----------------------------------------

    window.addEventListener("storage", function (event) {
        if (
            event.key === HOUSEHOLDS_KEY ||
            event.key === ROOMMATES_KEY ||
            event.key === SELECTED_HOUSEHOLD_KEY
        ) {
            households = loadData(HOUSEHOLDS_KEY);
            roommates = loadData(ROOMMATES_KEY);

            selectedHouseholdId =
                localStorage.getItem(SELECTED_HOUSEHOLD_KEY) || "";

            renderAll();
        }
    });

    renderAll();

})();


/* =========================================
   ROOMIEBUDGET - SHARED EXPENSES
========================================= */

(function () {
    const EXPENSES_KEY = "roomieExpenses";
    const CATEGORIES_KEY = "roomieCategories";
    const HOUSEHOLDS_KEY = "roomieHouseholds";
    const ROOMMATES_KEY = "roomieRoommates";
    const SELECTED_HOUSEHOLD_KEY = "roomieSelectedHousehold";
    const SETTINGS_KEY = "roomieBudgetSettings";

    // Run only on shared-expenses.html.
    if (!document.querySelector(".se-app-container")) return;

    // -----------------------------------------
    // PAGE ELEMENTS
    // -----------------------------------------

    const el = {
        householdSelector: document.getElementById("seHouseholdSelector"),
        noHousehold: document.getElementById("seNoHousehold"),
        summaryGrid: document.getElementById("seSummaryGrid"),

        totalSpending: document.getElementById("seTotalSpending"),
        monthlySpending: document.getElementById("seMonthlySpending"),
        transactionCount: document.getElementById("seTransactionCount"),
        activeRoommates: document.getElementById("seActiveRoommates"),

        currencyInfo: document.getElementById("seCurrencyInfo"),
        sharingInfo: document.getElementById("seSharingInfo"),

        addButton: document.getElementById("seAddExpenseBtn"),
        emptyAddButton: document.getElementById("seEmptyAddBtn"),

        search: document.getElementById("seSearch"),
        categoryFilter: document.getElementById("seCategoryFilter"),
        dateFilter: document.getElementById("seDateFilter"),
        clearFilters: document.getElementById("seClearFilters"),

        tableBody: document.getElementById("seExpenseTableBody"),
        emptyState: document.getElementById("seEmptyState"),
        showingCount: document.getElementById("seShowingCount"),

        modal: document.getElementById("seExpenseModal"),
        closeModal: document.getElementById("seCloseModal"),
        cancelModal: document.getElementById("seCancelModal"),
        modalTitle: document.getElementById("seModalTitle"),
        form: document.getElementById("seExpenseForm"),
        saveButton: document.getElementById("seSaveExpenseBtn"),

        description: document.getElementById("seDescription"),
        amount: document.getElementById("seAmount"),
        category: document.getElementById("seCategory"),
        date: document.getElementById("seDate"),
        paymentMethod: document.getElementById("sePaymentMethod"),
        paidBy: document.getElementById("sePaidBy"),
        splitMethod: document.getElementById("seSplitMethod"),
        participantList: document.getElementById("seParticipantList"),
        contributionHeading: document.getElementById("seContributionColumnHeading"),
        allocatedAmount: document.getElementById("seAllocatedAmount"),
        unallocatedAmount: document.getElementById("seUnallocatedAmount"),
        splitMessage: document.getElementById("seSplitMessage"),
        notes: document.getElementById("seNotes"),
        formMessage: document.getElementById("seFormMessage"),

        detailsModal: document.getElementById("seDetailsModal"),
        detailsTitle: document.getElementById("seDetailsTitle"),
        detailsSubtitle: document.getElementById("seDetailsSubtitle"),
        detailsContent: document.getElementById("seDetailsContent"),
        closeDetails: document.getElementById("seCloseDetails"),
        closeDetailsBtn: document.getElementById("seCloseDetailsBtn")
    };

    // -----------------------------------------
    // APPLICATION DATA
    // -----------------------------------------

    let expenses = loadArray(EXPENSES_KEY);
    let households = loadArray(HOUSEHOLDS_KEY);
    let roommates = loadArray(ROOMMATES_KEY);
    let categories = loadArray(CATEGORIES_KEY);
    let settings = loadSettings();

    let selectedHouseholdId =
        localStorage.getItem(SELECTED_HOUSEHOLD_KEY) || "";

    let editingExpenseId = null;

    // -----------------------------------------
    // STORAGE
    // -----------------------------------------

    function loadArray(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Could not load " + key, error);
            return [];
        }
    }

    function saveExpenses() {
        try {
            localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
            return true;
        } catch (error) {
            console.error("Could not save shared expenses:", error);
            alert("The expense could not be saved. Check your browser storage.");
            return false;
        }
    }

    function loadSettings() {
        const defaults = {
            currency: "KES",
            defaultSharing: "equal",
            settlementPreference: "manual"
        };

        try {
            const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));

            if (!saved || typeof saved !== "object") return defaults;

            return { ...defaults, ...saved };
        } catch (error) {
            console.error("Could not load budget settings:", error);
            return defaults;
        }
    }

    function refreshData() {
        expenses = loadArray(EXPENSES_KEY);
        households = loadArray(HOUSEHOLDS_KEY);
        roommates = loadArray(ROOMMATES_KEY);
        categories = loadArray(CATEGORIES_KEY);
        settings = loadSettings();

        const storedSelection =
            localStorage.getItem(SELECTED_HOUSEHOLD_KEY) || "";

        if (households.some(item => item.id === storedSelection)) {
            selectedHouseholdId = storedSelection;
        } else if (!households.some(item => item.id === selectedHouseholdId)) {
            selectedHouseholdId = "";
        }
    }

    // -----------------------------------------
    // GENERAL HELPERS
    // -----------------------------------------

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function createId() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return window.crypto.randomUUID();
        }

        return "shared-" + Date.now() + "-" +
            Math.random().toString(16).slice(2);
    }

    function getToday() {
        const date = new Date();

        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function formatDate(dateString) {
        if (!dateString) return "—";

        const date = new Date(dateString + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function formatMoney(amount) {
        const currency = settings.currency || "KES";

        try {
            return new Intl.NumberFormat("en-KE", {
                style: "currency",
                currency,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(Number(amount) || 0);
        } catch (error) {
            return currency + " " + (Number(amount) || 0).toFixed(2);
        }
    }

    function roundMoney(amount) {
        return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
    }

    function getSelectedHousehold() {
        return households.find(
            household => household.id === selectedHouseholdId
        ) || null;
    }

    function getHouseholdRoommates(householdId) {
        return roommates.filter(
            roommate =>
                roommate.householdId === householdId &&
                roommate.status === "active"
        );
    }

    function getSharedCategories() {
        return categories.filter(category => {
            const type = String(category.type || "").toLowerCase();

            return category.archived !== true &&
                (type === "shared" || type === "both");
        });
    }

    function getCategoryName(categoryId) {
        const category = categories.find(
            category => category.id === categoryId
        );

        return category ? category.name : "Unavailable Category";
    }

    function getDefaultSharingMethod() {
        const method = settings.defaultSharing || "equal";

        return ["equal", "percentage", "custom"].includes(method)
            ? method
            : "equal";
    }

    function showModal(modal) {
        modal.hidden = false;
        modal.classList.add("active");
    }

    function hideModal(modal) {
        modal.hidden = true;
        modal.classList.remove("active");
    }

    // -----------------------------------------
    // HOUSEHOLD SELECTOR
    // -----------------------------------------

    function renderHouseholdSelector() {
        el.householdSelector.innerHTML =
            '<option value="">Select a household</option>';

        households
            .slice()
            .sort((a, b) =>
                String(b.createdAt || "").localeCompare(
                    String(a.createdAt || "")
                )
            )
            .forEach(household => {
                const option = document.createElement("option");

                option.value = household.id;
                option.textContent =
                    `${household.name} — Room ${household.roomNumber}` +
                    (household.status === "archived" ? " (Archived)" : "");

                el.householdSelector.appendChild(option);
            });

        if (!households.some(item => item.id === selectedHouseholdId)) {
            const firstActive = households.find(
                household => household.status === "active"
            );

            selectedHouseholdId = firstActive?.id || households[0]?.id || "";
        }

        el.householdSelector.value = selectedHouseholdId;

        if (selectedHouseholdId) {
            localStorage.setItem(
                SELECTED_HOUSEHOLD_KEY,
                selectedHouseholdId
            );
        } else {
            localStorage.removeItem(SELECTED_HOUSEHOLD_KEY);
        }
    }

    // -----------------------------------------
    // CATEGORY DROPDOWNS
    // -----------------------------------------

    function renderCategories() {
        const previousCategory = el.category.value;
        const previousFilter = el.categoryFilter.value;

        const availableCategories = getSharedCategories();

        el.category.innerHTML =
            '<option value="">Select Category</option>';

        el.categoryFilter.innerHTML =
            '<option value="all">All Categories</option>';

        availableCategories.forEach(category => {
            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            el.category.appendChild(option);

            const filterOption = document.createElement("option");

            filterOption.value = category.id;
            filterOption.textContent = category.name;

            el.categoryFilter.appendChild(filterOption);
        });

        if (availableCategories.some(item => item.id === previousCategory)) {
            el.category.value = previousCategory;
        }

        if (
            previousFilter === "all" ||
            availableCategories.some(item => item.id === previousFilter)
        ) {
            el.categoryFilter.value = previousFilter;
        }
    }

    // -----------------------------------------
    // SETTINGS INFORMATION
    // -----------------------------------------

    function renderPreferenceInfo() {
        const sharingLabels = {
            equal: "Equal",
            percentage: "Percentage",
            custom: "Custom Amount"
        };

        el.currencyInfo.textContent =
            "Currency: " + (settings.currency || "KES");

        el.sharingInfo.textContent =
            "Default split: " +
            (sharingLabels[getDefaultSharingMethod()] || "Equal");
    }

    // -----------------------------------------
    // SUMMARY CARDS
    // -----------------------------------------

    function renderSummary() {
        const householdExpenses = expenses.filter(expense =>
            expense.type === "shared" &&
            expense.householdId === selectedHouseholdId
        );

        const total = householdExpenses.reduce(
            (sum, expense) => sum + Number(expense.amount || 0),
            0
        );

        const currentMonth = getToday().slice(0, 7);

        const monthlyTotal = householdExpenses
            .filter(expense => String(expense.date).startsWith(currentMonth))
            .reduce(
                (sum, expense) => sum + Number(expense.amount || 0),
                0
            );

        el.totalSpending.textContent = formatMoney(total);
        el.monthlySpending.textContent = formatMoney(monthlyTotal);
        el.transactionCount.textContent = householdExpenses.length;
        el.activeRoommates.textContent =
            getHouseholdRoommates(selectedHouseholdId).length;
    }

    // -----------------------------------------
    // PARTICIPANT SELECTION
    // -----------------------------------------

    function getSelectedParticipants() {
        return Array.from(
            el.participantList.querySelectorAll(
                ".se-participant-checkbox:checked"
            )
        ).map(checkbox => {
            const row = checkbox.closest(".se-participant-row");

            return {
                id: checkbox.value,
                name: checkbox.dataset.name,
                input: row.querySelector(".se-contribution-input")
            };
        });
    }

    function renderParticipants(existingParticipants = []) {
        const household = getSelectedHousehold();

        const activeMembers = household
            ? getHouseholdRoommates(household.id)
            : [];

        el.participantList.innerHTML = "";

        if (activeMembers.length === 0) {
            el.participantList.innerHTML =
                '<p>No active roommates are available in this household.</p>';

            updateSplitPreview();
            return;
        }

        const method = el.splitMethod.value;

        el.contributionHeading.textContent =
            method === "percentage"
                ? "Percentage (%)"
                : method === "custom"
                    ? "Amount"
                    : "Contribution";

        activeMembers.forEach(member => {
            const existing = existingParticipants.find(
                participant => participant.roommateId === member.id
            );

            const checked = existing
                ? true
                : true;

            const inputValue = existing
                ? method === "percentage"
                    ? existing.sharePercentage ?? ""
                    : method === "custom"
                        ? existing.shareAmount ?? ""
                        : ""
                : "";

            const row = document.createElement("div");

            row.className = "se-participant-row";

            row.innerHTML = `
                <label class="se-participant-person">
                    <input
                        type="checkbox"
                        class="se-participant-checkbox"
                        value="${escapeHTML(member.id)}"
                        data-name="${escapeHTML(member.fullName)}"
                        ${checked ? "checked" : ""}
                    >
                    <span>${escapeHTML(member.fullName)}</span>
                </label>

                <input
                    type="number"
                    class="se-contribution-input"
                    min="0"
                    step="${method === "percentage" ? "0.01" : "0.01"}"
                    placeholder="${
                        method === "percentage"
                            ? "e.g. 50"
                            : method === "custom"
                                ? "e.g. 500"
                                : "Calculated"
                    }"
                    value="${escapeHTML(inputValue)}"
                    ${method === "equal" ? "disabled" : ""}
                >
            `;

            el.participantList.appendChild(row);
        });

        updateSplitPreview();
    }

    // -----------------------------------------
    // CALCULATE CONTRIBUTIONS
    // -----------------------------------------

    function calculateContributions() {
        const amount = Number(el.amount.value);
        const method = el.splitMethod.value;
        const participants = getSelectedParticipants();

        if (!Number.isFinite(amount) || amount <= 0) {
            return {
                valid: false,
                shares: [],
                allocated: 0,
                unallocated: 0,
                message: "Enter the total expense amount first."
            };
        }

        if (participants.length === 0) {
            return {
                valid: false,
                shares: [],
                allocated: 0,
                unallocated: amount,
                message: "Select at least one participant."
            };
        }

        const totalCents = Math.round(amount * 100);
        const shares = [];

        // EQUAL CONTRIBUTION
        if (method === "equal") {
            const baseCents = Math.floor(
                totalCents / participants.length
            );

            let remainingCents = totalCents;

            participants.forEach((participant, index) => {
                const cents = index === participants.length - 1
                    ? remainingCents
                    : baseCents;

                remainingCents -= cents;

                shares.push({
                    roommateId: participant.id,
                    name: participant.name,
                    shareAmount: cents / 100,
                    sharePercentage: roundMoney(
                        (cents / totalCents) * 100
                    )
                });
            });

            return {
                valid: true,
                shares,
                allocated: amount,
                unallocated: 0,
                message: "The total amount is divided equally."
            };
        }

        // PERCENTAGE CONTRIBUTION
        if (method === "percentage") {
            const percentages = participants.map(participant => {
                const value = Number(participant.input.value);

                return Number.isFinite(value) && participant.input.value !== ""
                    ? value
                    : 0;
            });

            if (percentages.some(value => value < 0 || value > 100)) {
                return {
                    valid: false,
                    shares: [],
                    allocated: 0,
                    unallocated: amount,
                    message: "Each percentage must be between 0 and 100."
                };
            }

            const percentageTotal = percentages.reduce(
                (sum, value) => sum + value,
                0
            );

            if (Math.abs(percentageTotal - 100) > 0.001) {
                return {
                    valid: false,
                    shares: [],
                    allocated: 0,
                    unallocated: amount,
                    message:
                        `Your percentages currently total ${percentageTotal.toFixed(2)}%. They must total 100%.`
                };
            }

            let remainingCents = totalCents;

            participants.forEach((participant, index) => {
                const cents = index === participants.length - 1
                    ? remainingCents
                    : Math.round(
                        totalCents * percentages[index] / 100
                    );

                remainingCents -= cents;

                shares.push({
                    roommateId: participant.id,
                    name: participant.name,
                    shareAmount: cents / 100,
                    sharePercentage: percentages[index]
                });
            });

            return {
                valid: true,
                shares,
                allocated: amount,
                unallocated: 0,
                message: "Percentage contributions total 100%."
            };
        }

        // CUSTOM AMOUNT CONTRIBUTION
        if (method === "custom") {
            const customAmounts = participants.map(participant => {
                const value = Number(participant.input.value);

                return Number.isFinite(value) && participant.input.value !== ""
                    ? value
                    : 0;
            });

            if (customAmounts.some(value => value < 0)) {
                return {
                    valid: false,
                    shares: [],
                    allocated: 0,
                    unallocated: amount,
                    message: "Contribution amounts cannot be negative."
                };
            }

            const customCents = customAmounts.map(
                value => Math.round(value * 100)
            );

            const allocatedCents = customCents.reduce(
                (sum, value) => sum + value,
                0
            );

            const difference = totalCents - allocatedCents;

            customCents.forEach((cents, index) => {
                shares.push({
                    roommateId: participants[index].id,
                    name: participants[index].name,
                    shareAmount: cents / 100,
                    sharePercentage: roundMoney(
                        (cents / totalCents) * 100
                    )
                });
            });

            const allocated = allocatedCents / 100;

            return {
                valid: Math.abs(difference) <= 1,
                shares,
                allocated,
                unallocated: roundMoney(amount - allocated),
                message: Math.abs(difference) <= 1
                    ? "Custom contributions match the expense total."
                    : difference > 0
                        ? `You still need to allocate ${formatMoney(difference / 100)}.`
                        : `Your contributions exceed the expense by ${formatMoney(Math.abs(difference) / 100)}.`
            };
        }

        return {
            valid: false,
            shares: [],
            allocated: 0,
            unallocated: amount,
            message: "Select a valid contribution method."
        };
    }

    // -----------------------------------------
    // LIVE CONTRIBUTION PREVIEW
    // -----------------------------------------

    function updateSplitPreview() {
        const result = calculateContributions();

        el.allocatedAmount.textContent =
            formatMoney(result.allocated);

        el.unallocatedAmount.textContent =
            formatMoney(result.unallocated);

        el.splitMessage.textContent = result.message;

        el.splitMessage.className = result.valid
            ? "success"
            : "error";
    }

    // -----------------------------------------
    // MODAL
    // -----------------------------------------

    function openExpenseModal(expense = null) {
        const household = getSelectedHousehold();

        if (!household) {
            alert("Create or select a household first.");
            return;
        }

        if (household.status !== "active") {
            alert("This household is archived. You can view its expenses but cannot add new ones.");
            return;
        }

        if (getHouseholdRoommates(household.id).length === 0) {
            alert("Add at least one active roommate before recording a shared expense.");
            return;
        }

        editingExpenseId = expense ? expense.id : null;

        el.form.reset();
        el.formMessage.textContent = "";

        renderCategories();

        el.modalTitle.textContent = expense
            ? "Edit Shared Expense"
            : "Add Shared Expense";

        el.saveButton.textContent = expense
            ? "Update Expense"
            : "Save Expense";

        el.date.value = expense ? expense.date : getToday();

        el.description.value = expense ? expense.description : "";
        el.amount.value = expense ? expense.amount : "";
        el.category.value = expense ? expense.categoryId : "";
        el.paymentMethod.value = expense ? expense.paymentMethod : "";
        el.notes.value = expense ? expense.notes || "" : "";

        el.splitMethod.value = expense
            ? expense.splitMethod
            : getDefaultSharingMethod();

        renderPaidBy(expense?.paidByMemberId || "");

        renderParticipants(expense?.participants || []);

        updateSplitPreview();

        showModal(el.modal);
        el.description.focus();
    }

    function closeExpenseModal() {
        hideModal(el.modal);
        el.form.reset();
        el.formMessage.textContent = "";
        editingExpenseId = null;
    }

    function renderPaidBy(selectedId = "") {
        const household = getSelectedHousehold();

        const members = household
            ? getHouseholdRoommates(household.id)
            : [];

        el.paidBy.innerHTML =
            '<option value="">Select who paid</option>';

        members.forEach(member => {
            const option = document.createElement("option");

            option.value = member.id;
            option.textContent = member.fullName;

            el.paidBy.appendChild(option);
        });

        el.paidBy.value = selectedId;
    }

    // -----------------------------------------
    // ADD / UPDATE EXPENSE
    // -----------------------------------------

    function handleFormSubmit(event) {
        event.preventDefault();

        const household = getSelectedHousehold();

        if (!household || household.status !== "active") {
            el.formMessage.textContent =
                "Select an active household.";
            return;
        }

        const description = el.description.value.trim();
        const amount = Number(el.amount.value);
        const categoryId = el.category.value;
        const date = el.date.value;
        const paymentMethod = el.paymentMethod.value;
        const paidByMemberId = el.paidBy.value;
        const splitMethod = el.splitMethod.value;
        const notes = el.notes.value.trim();

        if (!description || description.length > 80) {
            el.formMessage.textContent =
                "Enter a valid expense description.";
            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            el.formMessage.textContent =
                "Enter an amount greater than zero.";
            return;
        }

        if (!getSharedCategories().some(item => item.id === categoryId)) {
            el.formMessage.textContent =
                "Select an available shared category.";
            return;
        }

        if (!date || date > getToday()) {
            el.formMessage.textContent =
                "Select a valid expense date.";
            return;
        }

        const payer = getHouseholdRoommates(household.id).find(
            member => member.id === paidByMemberId
        );

        if (!payer) {
            el.formMessage.textContent =
                "Select an active household member who paid.";
            return;
        }

        if (!paymentMethod) {
            el.formMessage.textContent =
                "Select a payment method.";
            return;
        }

        const contributionResult = calculateContributions();

        if (!contributionResult.valid) {
            el.formMessage.textContent = contributionResult.message;
            return;
        }

        const existingExpense = editingExpenseId
            ? expenses.find(item =>
                item.id === editingExpenseId &&
                item.type === "shared"
            )
            : null;

        const expense = {
            id: editingExpenseId || createId(),
            type: "shared",
            description,
            amount: roundMoney(amount),
            categoryId,
            householdId: household.id,
            paidByMemberId: payer.id,
            paidByName: payer.fullName,
            date,
            paymentMethod,
            splitMethod,

            // Store participant names and contribution snapshots.
            participants: contributionResult.shares,

            notes,

            createdAt:
                existingExpense?.createdAt || new Date().toISOString(),

            updatedAt: new Date().toISOString()
        };

        let updatedExpenses;

        if (editingExpenseId) {
            updatedExpenses = expenses.map(item =>
                item.id === editingExpenseId
                    ? expense
                    : item
            );
        } else {
            updatedExpenses = [...expenses, expense];
        }

        // Preserve all personal expenses and other household records.
        const previousExpenses = expenses;
        expenses = updatedExpenses;

        if (!saveExpenses()) {
            expenses = previousExpenses;
            return;
        }

        closeExpenseModal();
        renderAll();
    }

    // -----------------------------------------
    // EXPENSE FILTERING
    // -----------------------------------------

    function getFilteredExpenses() {
        const searchTerm = el.search.value.trim().toLowerCase();
        const categoryValue = el.categoryFilter.value;
        const dateValue = el.dateFilter.value;

        const today = getToday();

        const now = new Date();

        const firstDayOfMonth =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

        const weekStart = [
            sevenDaysAgo.getFullYear(),
            String(sevenDaysAgo.getMonth() + 1).padStart(2, "0"),
            String(sevenDaysAgo.getDate()).padStart(2, "0")
        ].join("-");

        return expenses
            .filter(expense =>
                expense.type === "shared" &&
                expense.householdId === selectedHouseholdId
            )
            .filter(expense => {
                const categoryName = getCategoryName(expense.categoryId);

                const matchesSearch =
                    String(expense.description || "").toLowerCase().includes(searchTerm) ||
                    categoryName.toLowerCase().includes(searchTerm) ||
                    String(expense.paidByName || "").toLowerCase().includes(searchTerm) ||
                    String(expense.notes || "").toLowerCase().includes(searchTerm);

                const matchesCategory =
                    categoryValue === "all" ||
                    expense.categoryId === categoryValue;

                let matchesDate = true;

                if (dateValue === "today") {
                    matchesDate = expense.date === today;
                } else if (dateValue === "week") {
                    matchesDate =
                        expense.date >= weekStart &&
                        expense.date <= today;
                } else if (dateValue === "month") {
                    matchesDate =
                        expense.date >= firstDayOfMonth &&
                        expense.date <= today;
                }

                return matchesSearch && matchesCategory && matchesDate;
            })
            .sort((a, b) =>
                String(b.date).localeCompare(String(a.date)) ||
                String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
            );
    }

    // -----------------------------------------
    // EXPENSE TABLE
    // -----------------------------------------

    function renderExpenses() {
        const filtered = getFilteredExpenses();

        el.tableBody.innerHTML = "";

        if (filtered.length === 0) {
            el.emptyState.classList.add("visible");
        } else {
            el.emptyState.classList.remove("visible");

            filtered.forEach(expense => {
                const row = document.createElement("tr");

                const splitLabels = {
                    equal: "Equal",
                    percentage: "Percentage",
                    custom: "Custom"
                };

                row.innerHTML = `
                    <td>
                        <span class="se-expense-description">
                            ${escapeHTML(expense.description)}
                        </span>
                        ${expense.notes ? `
                            <span class="se-expense-notes">
                                ${escapeHTML(expense.notes)}
                            </span>
                        ` : ""}
                    </td>

                    <td>
                        <span class="se-category-label">
                            ${escapeHTML(getCategoryName(expense.categoryId))}
                        </span>
                    </td>

                    <td>${formatDate(expense.date)}</td>

                    <td>${escapeHTML(expense.paidByName || "Unknown")}</td>

                    <td>
                        <span class="se-split-label">
                            ${splitLabels[expense.splitMethod] || "Unknown"}
                        </span>
                    </td>

                    <td>
                        <span class="se-expense-amount">
                            ${formatMoney(expense.amount)}
                        </span>
                    </td>

                    <td>
                        <div class="se-action-buttons">

                            <button
                                type="button"
                                class="se-action-btn"
                                data-action="view"
                                data-id="${escapeHTML(expense.id)}"
                            >View</button>

                            <button
                                type="button"
                                class="se-action-btn"
                                data-action="edit"
                                data-id="${escapeHTML(expense.id)}"
                            >Edit</button>

                            <button
                                type="button"
                                class="se-action-btn delete"
                                data-action="delete"
                                data-id="${escapeHTML(expense.id)}"
                            >Delete</button>

                        </div>
                    </td>
                `;

                el.tableBody.appendChild(row);
            });
        }

        const total = expenses.filter(expense =>
            expense.type === "shared" &&
            expense.householdId === selectedHouseholdId
        ).length;

        el.showingCount.textContent =
            `Showing ${filtered.length} of ${total} expenses`;
    }

    // -----------------------------------------
    // VIEW EXPENSE DETAILS
    // -----------------------------------------

    function viewExpense(expense) {
        el.detailsTitle.textContent = expense.description;
        el.detailsSubtitle.textContent =
            "Recorded on " + formatDate(expense.date);

        const household = households.find(
            item => item.id === expense.householdId
        );

        const splitLabels = {
            equal: "Equal Contribution",
            percentage: "Percentage Contribution",
            custom: "Custom Amount"
        };

        const details = [
            ["Description", expense.description],
            ["Household", household ? household.name : "Unavailable"],
            ["Category", getCategoryName(expense.categoryId)],
            ["Total Amount", formatMoney(expense.amount)],
            ["Date", formatDate(expense.date)],
            ["Payment Method", expense.paymentMethod],
            ["Paid By", expense.paidByName],
            ["Contribution Method", splitLabels[expense.splitMethod] || "Unknown"],
            ["Notes", expense.notes || "None"]
        ];

        el.detailsContent.innerHTML = details.map(([label, value]) => `
            <div class="se-detail-item">
                <span>${escapeHTML(label)}</span>
                <strong>${escapeHTML(value || "—")}</strong>
            </div>
        `).join("");

        const contributionHeading = document.createElement("div");

        contributionHeading.className = "se-contribution-list";

        contributionHeading.innerHTML = `
            <h3>Roommate Contributions</h3>
            ${
                (expense.participants || []).map(participant => `
                    <div class="se-contribution-item">
                        <span>${escapeHTML(participant.name)}</span>
                        <strong>
                            ${formatMoney(participant.shareAmount)}
                            ${
                                expense.splitMethod === "percentage"
                                    ? ` (${Number(participant.sharePercentage).toFixed(2)}%)`
                                    : ""
                            }
                        </strong>
                    </div>
                `).join("") || "<p>No contribution details recorded.</p>"
            }
        `;

        el.detailsContent.appendChild(contributionHeading);

        showModal(el.detailsModal);
    }

    // -----------------------------------------
    // EDIT AND DELETE ACTIONS
    // -----------------------------------------

    function handleTableAction(event) {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const expense = expenses.find(item =>
            item.id === button.dataset.id &&
            item.type === "shared"
        );

        if (!expense) return;

        const action = button.dataset.action;

        if (action === "view") {
            viewExpense(expense);
        }

        if (action === "edit") {
            const household = households.find(
                item => item.id === expense.householdId
            );

            if (household && household.status === "archived") {
                alert("This household is archived. Its expenses can be viewed but not edited.");
                return;
            }

            openExpenseModal(expense);
        }

        if (action === "delete") {
            const confirmed = confirm(
                `Delete "${expense.description}"? This action cannot be undone.`
            );

            if (!confirmed) return;

            const previousExpenses = expenses;

            expenses = expenses.filter(
                item => item.id !== expense.id
            );

            if (!saveExpenses()) {
                expenses = previousExpenses;
                return;
            }

            renderAll();
        }
    }

    // -----------------------------------------
    // MAIN RENDER FUNCTION
    // -----------------------------------------

    function renderAll() {
        renderHouseholdSelector();
        renderPreferenceInfo();
        renderCategories();

        const household = getSelectedHousehold();

        if (!household) {
            el.noHousehold.hidden = false;
            el.summaryGrid.hidden = true;

            el.tableBody.innerHTML = "";
            el.emptyState.classList.remove("visible");
            el.showingCount.textContent = "No household selected";

            return;
        }

        el.noHousehold.hidden = true;
        el.summaryGrid.hidden = false;

        renderSummary();
        renderExpenses();
    }

    // -----------------------------------------
    // EVENT LISTENERS
    // -----------------------------------------

    el.addButton.addEventListener("click", () => openExpenseModal());

    el.emptyAddButton.addEventListener("click", () => openExpenseModal());

    el.closeModal.addEventListener("click", closeExpenseModal);

    el.cancelModal.addEventListener("click", closeExpenseModal);

    el.form.addEventListener("submit", handleFormSubmit);

    el.tableBody.addEventListener("click", handleTableAction);

    el.search.addEventListener("input", renderExpenses);

    el.categoryFilter.addEventListener("change", renderExpenses);

    el.dateFilter.addEventListener("change", renderExpenses);

    el.clearFilters.addEventListener("click", () => {
        el.search.value = "";
        el.categoryFilter.value = "all";
        el.dateFilter.value = "all";

        renderExpenses();
    });

    el.householdSelector.addEventListener("change", function () {
        selectedHouseholdId = this.value;

        if (selectedHouseholdId) {
            localStorage.setItem(
                SELECTED_HOUSEHOLD_KEY,
                selectedHouseholdId
            );
        } else {
            localStorage.removeItem(SELECTED_HOUSEHOLD_KEY);
        }

        renderAll();
    });

    el.splitMethod.addEventListener("change", () => {
        renderParticipants();
    });

    el.amount.addEventListener("input", updateSplitPreview);

    el.participantList.addEventListener("change", event => {
        if (
            event.target.classList.contains("se-participant-checkbox") ||
            event.target.classList.contains("se-contribution-input")
        ) {
            updateSplitPreview();
        }
    });

    el.participantList.addEventListener("input", event => {
        if (event.target.classList.contains("se-contribution-input")) {
            updateSplitPreview();
        }
    });

    el.closeDetails.addEventListener("click", () => {
        hideModal(el.detailsModal);
    });

    el.closeDetailsBtn.addEventListener("click", () => {
        hideModal(el.detailsModal);
    });

    [el.modal, el.detailsModal].forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                hideModal(modal);
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            hideModal(el.modal);
            hideModal(el.detailsModal);
        }
    });

    // -----------------------------------------
    // SYNC WITH OTHER BROWSER TABS
    // -----------------------------------------

    window.addEventListener("storage", event => {
        const relevantKeys = [
            EXPENSES_KEY,
            CATEGORIES_KEY,
            HOUSEHOLDS_KEY,
            ROOMMATES_KEY,
            SELECTED_HOUSEHOLD_KEY,
            SETTINGS_KEY
        ];

        if (relevantKeys.includes(event.key)) {
            refreshData();
            renderAll();
        }
    });

    renderAll();

})();


/*=========================================
    ROOMIEBUDGET - SETTLEMENTS MANAGEMENT
==========================================*/

(function () {
    "use strict";

    // Storage Keys
    const EXPENSES_KEY = "roomieExpenses";
    const HOUSEHOLDS_KEY = "roomieHouseholds";
    const ROOMMATES_KEY = "roomieRoommates";
    const SETTLEMENTS_KEY = "roomieSettlements";
    const SELECTED_HOUSEHOLD_KEY = "roomieSelectedHousehold";
    const SETTINGS_KEY = "roomieBudgetSettings";

    const page = document.querySelector(".st-app-container");
    if (!page) return;

    // Element Preferences
    const el = {
        householdSelector: document.getElementById("stHouseholdSelector"),

        totalOutstanding: document.getElementById("stTotalOutstanding"),
        youOwe: document.getElementById("stYouOwe"),
        owedToYou: document.getElementById("stOwedToYou"),
        completedCount: document.getElementById("stCompletedCount"),

        balanceStatus: document.getElementById("stBalanceStatus"),
        balanceSummary: document.getElementById("stBalanceSummary"),

        settlementMode: document.getElementById("stSettlementMode"),
        suggestionsList: document.getElementById("stSuggestionsList"),

        historyCount: document.getElementById("stHistoryCount"),
        search: document.getElementById("stSettlementSearch"),
        statusFilter: document.getElementById("stStatusFilter"),
        dateFilter: document.getElementById("stDateFilter"),
        tableBody: document.getElementById("stSettlementTableBody"),
        historyEmpty: document.getElementById("stHistoryEmpty"),

        recordButton: document.getElementById("stRecordSettlementBtn"),

        modal: document.getElementById("stSettlementModal"),
        modalTitle: document.getElementById("stModalTitle"),
        closeModal: document.getElementById("stCloseModal"),
        form: document.getElementById("stSettlementForm"),

        settlementHousehold: document.getElementById("stSettlementHousehold"),
        payer: document.getElementById("stPayer"),
        recipient: document.getElementById("stRecipient"),
        amount: document.getElementById("stAmount"),
        paymentDate: document.getElementById("stPaymentDate"),
        paymentMethod: document.getElementById("stPaymentMethod"),
        settlementStatus: document.getElementById("stSettlementStatus"),
        notes: document.getElementById("stSettlementNotes"),

        formMessage: document.getElementById("stFormMessage"),
        cancelSettlement: document.getElementById("stCancelSettlement"),
        saveSettlement: document.getElementById("stSaveSettlement"),

        detailsModal: document.getElementById("stDetailsModal"),
        closeDetailsModal: document.getElementById("stCloseDetailsModal"),
        detailsContent: document.getElementById("stDetailsContent"),
        closeDetailsButton: document.getElementById("stCloseDetailsBtn")
    };

    // Storage Helpers
    function loadArray(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data :[];
        } catch(error) {
            console.error(`Could not load ${key}:`,error);
            return [];
        }
    }

    function saveArray(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function loadSettings() {
        try {
            return JSON.parse (
                localStorage.getItem(SETTINGS_KEY) || "{}"
            );
        } catch (error) {
            return {};
        }
    }

    let households = loadArray(HOUSEHOLDS_KEY);
    let roommates = loadArray(ROOMMATES_KEY);
    let expenses = loadArray(EXPENSES_KEY);
    let settlements = loadArray(SETTLEMENTS_KEY);
    let settings = loadSettings();

    let selectedHouseholdId = localStorage.getItem(SELECTED_HOUSEHOLD_KEY) || "";
    let editingSettlementId = null;

    // General Helpers
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        })[character]);
    }

    function formatMoney(amount) {
        const currency = settings.currency || "KES";

        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: currency,
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);
    }

    function toCents(amount) {
        return Math.round((Number(amount) || 0)* 100);
    }

    function fromCents(amount) {
        return amount / 100;
    }

    function getToday() {
        const date = new Date();
        const localDate = new Date(date.getTime() - date.getTimezoneOffset()* 60000);

        return localDate.toISOString().split("T")[0];
    }

    function getHousehold(householdId) {
        return households.find(household => household.id === householdId);
    }

    function getSelectedHousehold() {
        return getHousehold(selectedHouseholdId);
    }

    function getHouseHoldSettlements(householdId) {
        return settlements.filter(settlement => settlement.householdId === householdId);
    }

    function getHouseholdExpenses(householdId) {
        return expenses.filter(expense => expense.type === "shared" && expense.householdId === householdId);
    }

    function getMemberName(memberId, fallback = "Unknown member") {
        const roommate = roommates.find(member => member.id === memberId);

        return roommate?.fullName || fallback;
    }

    // Household Selection
    function renderHouseholdSelector() {
        const activeHouseholds = households.filter(household => household.status === "active");

        if(!activeHouseholds.some(household => household.id === selectedHouseholdId)) {
            selectedHouseholdId = activeHouseholds[0]?.id || "";
        }

        localStorage.setItem(SELECTED_HOUSEHOLD_KEY, selectedHouseholdId);

        const options = activeHouseholds.map(household => `<option value = "${escapeHTML(household.id)}"> ${escapeHTML(household.name)}</option>`).join("");

        if(el.householdSelector) {
            el.householdSelector.innerHTML = `<option value = "">SelectHousehold</option> ${options}`;

            el.householdSelector.value = selectedHouseholdId;
        }

    }

    // Calculate Roommate Balances
    function calculateBalances(householdId, excludedSettlementId = null) {
        const balances = {};
        const memberName = {};

        function addMember(id, name){
            if(!id) return;
            if(!balances[id]) {
                balances[id] = 0;
            }
            if(name) {
                memberName[id] = name;
            }
        }

        // Include current and inactive household members
        roommates.filter(member => member.householdId === householdId)
                .forEach(member => {
                    addMember(member.id, member.fullName);
                });

        const householdExpenses = getHouseholdExpenses(householdId);

        // Calculate contributions from shared expenses
        householdExpenses.forEach(expense => {
            const amount = toCents(expense.amount);

            addMember(expense.paidByMemberId, expense.paidByName);

            // The person who paid receives credit for the full amount
            balances[expense.paidByMemberId] += amount;

            // Each participant is responsible for their share
            (expense.participants || []).forEach(participant => {
                addMember(participant.roommateId, participant.name);

                balances[participant.roommateId] -= toCents(participant.shareAmount);
            });
        });

        // Apply completed settlements only
        getHouseHoldSettlements(householdId)
            .filter(settlement => settlement.status === "completed" && settlement.id !== excludedSettlementId)
            .forEach(settlement => {
                addMember(settlement.payerId, settlement.payerName);
                addMember(settlement.recipientId, settlement.recipientName);

                const amount = toCents(settlement.amount);

                balances[settlement.payerId] += amount; //Debtor pays; their outstanding debt decreases
                balances[settlement.recipientId] -= amount; //Creditor receives; their outstanding credit decreases
            });

        return Object.keys(balances).map(id => ({
            id, name: memberName[id] || getMemberName(id), balance: balances[id]
        }));

    }

    // Generate Settlement Suggestions
    function generateSuggestion(householdId) {
        const balances = calculateBalances(householdId);
        const debtors = balances
            .filter(member => member.balance < 0)
            .map(member => ({
                ...member, remaining: Math.abs(member.balance)
            }))
            .sort((a, b) => b.remaining - a.remaining);

        const creditors = balances
            .filter(member => member.balance > 0)
            .map(member => ({
                ...member, remaining: member.balance
            }))
            .sort((a, b) => b.remaining - a.remaining);

        const suggestions = [];

        let debtorIndex=0;
        let creditorIndex=0;
        while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
            const debtor = debtors[debtorIndex];
            const creditor = creditors[creditorIndex];

            const amount = Math.min(debtor.remaining, creditor.remaining);
            if(amount > 0) {
                suggestions.push({
                    householdId,
                    payerId: debtor.id,
                    payerName: debtor.name,
                    recipientId: creditor.id,
                    recipientName: creditor.name,
                    amount: fromCents(amount)
                });
            }

            debtor.remaining -= amount;
            creditor.remaining -= amount;
            if(debtor.remaining === 0) debtorIndex++;
            if(creditor.remaining === 0) creditorIndex++;
        }

        return suggestions;
    }

    // Render Balance Overview
    function renderBalances() {
        const household = getSelectedHousehold();

        if(!household) {
            el.totalOutstanding.textContent = formatMoney(0);
            el.youOwe.textContent = formatMoney(0);
            el.owedToYou.textContent = formatMoney(0);
            el.completedCount.textContent = "0";
            el.balanceStatus.textContent = "No household selected";
            el.balanceSummary.innerHTML = `<p>Select or create an active household to view balances.</p>`;

            return;
        }

        const balances = calculateBalances(household.id);
        const totalOwed = balances
            .filter(member => member.balance < 0)
            .reduce((total, member) => total + Math.abs(member.balance), 0);
        
        const totalOwedToMembers = balances
            .filter(member => member.balance > 0)
            .reduce((total, member) => total + member.balance, 0);

        const outstanding = Math.min(totalOwed, totalOwedToMembers);
        const completed = getHouseHoldSettlements(household.id)
            .filter(settlement => settlement.status === "completed");

        el.totalOutstanding.textContent = formatMoney(fromCents(outstanding));
        el.youOwe.textContent = formatMoney(fromCents(totalOwed));
        el.owedToYou.textContent = formatMoney(fromCents(totalOwedToMembers));
        el.completedCount.textContent = completed.length;

        if(outstanding === 0) {
            el.balanceStatus.textContent = "All balances settled";
        } else {
            el.balanceStatus.textContent = "Outstanding balances";
        }

        el.balanceSummary.innerHTML = balances
            .filter(member => member.balance !== 0)
            .sort((a, b) => a.balance - b.balance)
            .map(member => `
                <div class = "st-balance-item">
                    <div>
                        <strong>${escapeHTML(member.name)}</strong>
                        <small>${member.balance < 0 ? "Owes":"Is owed"}
                    </div>

                    <strong class="${member.balance < 0 ? "st-negative-balance":"st-positive-balance"}">
                        ${formatMoney(fromCents(Math.abs(member.balance)))}
                    </strong>
                </div>
                `).join("") || `<p>Everyone is financially settled in this household</p>`;
    }

    // Render Settlement Suggestion
    function renderSuggestion() {
        const household = getSelectedHousehold();
        const preference = settings.settlementPreference || "manual";

        el.settlementMode.textContent = preference === "automatic" ?"Automatic Calculation" : "Manual Confirmation";

        if(!household) {
            el.suggestionsList.innerHTML =`<p>Select a household to view settlement suggestions</p>`;
            return;
        }
        const suggestions = generateSuggestion(household.id);
        if(!suggestions.length) {
            el.suggestionsList.innerHTML =`<p>No outstanding settlements. Everyone is up to date!</p>`;
            return;
        }

        el.suggestionsList.innerHTML = suggestions.map((suggestion, index) => `
            <div class="st-suggestion-item">
                <div>
                    <strong>${escapeHTML(suggestion.payerName)} -> ${escapeHTML(suggestion.recipientName)}</strong>
                    <p>${formatMoney(suggestion.amount)}</p>
                </div>

                <button type="button" class="st-secondary-btn" data-suggestion-index="${index}">
                    RecordPayment
                </button>
            </div>
        `).join("");

        el.suggestionsList.querySelectorAll(
            "[data-suggestion-index]"
        ).forEach(button => {
            button.addEventListener("click", () => {
                const suggestion = suggestions[Number(button.dataset.suggestionIndex)];

                openSettlementModal(suggestion);
            });
        });
    }

    //Render Settlement History
    function renderHistory() {
        const household = getSelectedHousehold();

        if(!household) {
            el.tableBody.innerHTML = "";
            el.historyCount.textContent = "0";
            el.historyEmpty.style.display = "block";
            return;
        }

        const searchTerm = el.search.value.trim().toLowerCase();
        const status = el.statusFilter.value;
        const dateFilter = el.dateFilter.value;
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        let records = getHouseHoldSettlements(household.id);
        records = records.filter(settlement => {
            const searchText = [settlement.payerName, settlement.recipientName, settlement.paymentMethod, settlement.notes].join("").toLowerCase();
            const matchesSearch = searchText.includes(searchTerm);
            const matchesStatus = status === "all" || settlement.status === status;
            const paymentDate =new Date(`${settlement.paymentDate}T00:00:00`);

            let matchesDate = true;
            if(dateFilter === "month") {
                matchesDate = paymentDate.getMonth() === currentMonth.getMonth() && paymentDate.getFullYear() === currentYear;
            }

            if(dateFilter === "last-month") {
                const lastMonth = new Date(currentYear, currentMonth - 1, 1);
            }

            matchesDate = paymentDate.getMonth() === lastMonth.getMonth() && paymentDate.getFullYear() === lastMonth.getFullYear();
            return matchesSearch && matchesStatus && matchesDate;
        });

        records.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));

        el.historyCount.textContent = records.length;
        el.historyEmpty.style.display = records.length ? "none":"block";
        el.tableBody.innerHTML = records.map(settlement => `
            <tr>
                <td>${escapeHTML(settlement.paymentDate)}</td>
                <td>${escapeHTML(settlement.payerName)}</td>
                <td>${escapeHTML(settlement.recipientName)}</td>
                <td>${escapeHTML(settlement.paymentMethod)}</td>
                <td>${formatMoney(settlement.amount)}</td>
                <td><span class="st-status-badge ${settlement.status}">
                    ${escapeHTML(settlement.status)}
                </span></td>
                <td>
                    <button type="button" class="st-action-btn" data-action="view" data-id="${escapeHTML(settlement.id)}">
                        View
                    </button>
                    <button type="button" class="st-action-btn" data-action="edit" data-id="${escapeHTML(settlement.id)}">
                        Edit
                    </button>
                    <button type="button" class="st-action-btn" data-action="delete" data-id="${escapeHTML(settlement.id)}
                        Delete
                    </button>
            `).join("");
    }

    // Render Settlement Household Options
    function renderSettlementHouseholdOptions() {
        const households = loadArray(HOUSEHOLDS_KEY);

        const activeHouseholds = households.filter(household => household.status !== "archived");
        if(!el.settlementHousehold) return;
        if(activeHouseholds.length === 0) {
            el.settlementHousehold.innerHTML = `<option value = "">No active households available</option>`;
            el.settlementHousehold.disabled = true;
            return;
        }

        el.settlementHousehold.disabled = false;

        const selectedHouseholdId = el.householdSelector?.value || localStorage.getItem(SELECTED_HOUSEHOLD_KEY) || "";

        const options = activeHouseholds.map(household => `
            <option value = "${escapeHTML(household.id)}">
                ${escapeHTML(household.name)}
            </option>
        `).join("");

        el.settlementHousehold.innerHTML = `
            <option value = "">Select household</option>
            ${options}
        `;

        if(activeHouseholds.some(household => household.id === selectedHouseholdId)) {
            el.settlementHousehold.value = selectedHouseholdId;
        }
    }

    // Render Partcipants/members of a household
    function renderSettlementParticipants(
        householdId = el.settlementHousehold.value,
        selectedPayer = "",
        selectedRecipient = ""
    ) {
        if(!householdId) {
            el.payer.innerHTML = '<option value = "">Select household first</option>';
            el.recipient.innerHTML = `<option value = "">Select household first</option>`;

            return;
        }

         const membersMap = new Map();
        // Include current and inactive household members
        roommates
            .filter(roommate => roommate.householdId === householdId)
            .forEach(roommate => {
                membersMap.set(roommate.id, {
                    id: roommate.id, name: roommate.fullName
                });
            });

        // Include historical payers and participants.
        expenses
            .filter(expense => expense.type === "shared" && expense.householdId === householdId)
            .forEach(expense => {
                if(expense.paidByMemberId) {
                    membersMap.set(expense.paidByMemberId, {
                        id:expense.paidByMemberId, name: expense.paidByMemberId || "Former member"});
                }

            (expense.participants || []).forEach(participant => {
                if(participant.roommateId) {
                    membersMap.set(participant.roommateId, {
                        id: participant.roommateId, name: participant.name || "Former member"
                    });
                }
            });
            });

        const members = [...membersMap.values()];
        if(members.length === 0) {
            el.payer.innerHTML = `<option value = "">No participants available</option>`;
            el.recipient.innerHTML = `option value = "">No participants available</option>`;

            return;
        }

        const options = members.map(member => `
            <option value = "${escapeHTML(member.id)}">
                ${escapeHTML(member.name)}
            </option>
        `).join("");

        el.payer.innerHTML = `<option value = "">Select payer</option> ${options}`;
        el.recipient.innerHTML = `<option value = "">Select recipient</option> ${options}`;
        el.payer.value = selectedPayer;
        el.recipient.value = selectedRecipient;
    }

    // function renderSettlementParticipants(
    //     householdId = el.settlementHousehold.value,
    //     selectedPayer = "",
    //     selectedRecipient = ""
    // ) {
    //     console.log("Settlement household:", householdId);

    //     if (!householdId) {
    //         console.warn("No household selected.");

    //         el.payer.innerHTML = '<option value="">Select household first</option>';
    //         el.recipient.innerHTML = '<option value="">Select household first</option>';
    //         return;
    //     }

    //     // Reload the latest data directly from localStorage.
    //     const allRoommates = loadArray(ROOMMATES_KEY);
    //     const allExpenses = loadArray(EXPENSES_KEY);

    //     console.log("All roommates:", allRoommates);

    //     // Get roommates belonging to the selected household.
    //     const householdMembers = allRoommates.filter(
    //         roommate => String(roommate.householdId) === String(householdId)
    //     );

    //     console.log("Matching household members:", householdMembers);

    //     const membersMap = new Map();

    //     householdMembers.forEach(roommate => {
    //         membersMap.set(String(roommate.id), {
    //             id: String(roommate.id),
    //             name: roommate.fullName || "Unnamed member"
    //         });
    //     });

    //     // Include historical participants and payers.
    //     allExpenses
    //         .filter(expense =>
    //             expense.type === "shared" &&
    //             String(expense.householdId) === String(householdId)
    //         )
    //         .forEach(expense => {

    //             if (expense.paidByMemberId) {
    //                 membersMap.set(String(expense.paidByMemberId), {
    //                     id: String(expense.paidByMemberId),
    //                     name: expense.paidByName || "Former member"
    //                 });
    //             }

    //             (expense.participants || []).forEach(participant => {
    //                 if (participant.roommateId) {
    //                     membersMap.set(String(participant.roommateId), {
    //                         id: String(participant.roommateId),
    //                         name: participant.name || "Former member"
    //                     });
    //                 }
    //             });
    //         });

    //     const members = [...membersMap.values()];

    //     console.log("Final settlement participants:", members);

    //     const options = members.map(member => `
    //         <option value="${escapeHTML(member.id)}">
    //             ${escapeHTML(member.name)}
    //         </option>
    //     `).join("");

    //     el.payer.innerHTML = `
    //         <option value="">Select payer</option>
    //         ${options}
    //     `;

    //     el.recipient.innerHTML = `
    //         <option value="">Select recipient</option>
    //         ${options}
    //     `;

    //     el.payer.value = selectedPayer;
    //     el.recipient.value = selectedRecipient;

    //     console.log("Payer dropdown options:", el.payer.options.length);
    //     console.log("Recipient dropdown options:", el.recipient.options.length);
    // }

    // Modal Management
    function openSettlementModal(suggestion = null, settlement = null) {
        renderSettlementHouseholdOptions();
        editingSettlementId = settlement?.id || null;
        const householdId = settlement?.householdId || suggestion?.householdId || selectedHouseholdId;

        el.form.reset();
        el.modalTitle.textContent = settlement ?"Edit Settlement":"Record Settlement";
        el.settlementHousehold.value = householdId;

        renderSettlementParticipants(
            householdId, 
            settlement?.payerId || suggestion?.payerId || "", 
            settlement?.recipientId || suggestion?.recipientId || "");

        el.amount.value = settlement?.amount || suggestion?.amount || "";
        el.paymentDate.value = settlement?.paymentDate || getToday();
        el.paymentMethod.value = settlement?.paymentMethod || "mpesa";
        el.settlementStatus.value = settlement?.status || "pending";
        el.notes.value = settlement?.notes || "";
        el.formMessage.textContent = "";
        el.modal.style.display = "flex";
    }

    function closeSettlementModal() {
        el.modal.style.display = "none";
        editingSettlementId = null;
    }

    function closeDetailsModal() {
        el.detailsModal.style.display = "none";
    }

    // Validate Settlement
    function validateSettlement(data) {
        if(!data.householdId) {
            return "Please select a household.";
        }
        
        if(!data.payerId || !data.recipientId) {
            return "Please select both the payer and recipient";
        }

        if(data.payerId === data.recipientId) {
            return "The payer and recipient must be different people";
        }

        if(!Number.isFinite(data.amount) || data.amount <= 0) {
            return "Enter a valid amount greater than zero";
        }

        if(!data.paymentDate) {
            return "Please select a payment date";
        }

        const householdMembers = roommates.filter(member => member.householdId === data.householdId);

        if(!householdMembers.some(member => member.id === data.payerId) || !householdMembers.some(member => member.id === data.recipientId)) {
            return "Both people must belong to the selected household";
        }

        // Calculate balances excluding the settlement being edited
        const balances = calculateBalances(data.householdId, editingSettlementId);
        const payer = balances.find(member => member.id === data.payerId);
        const recipient = balances.find(member => member.id === data.recipientId);
        if(!payer || !recipient) {
            return "Could not calculate the selected members' balances";
        }
        const amountCents = toCents(data.amount);
        if(payer.balance >= 0) {
            return "The selected payer does not currently owe money";
        }

        if(recipient.balance <= 0) {
            return "The selected recipient is not currently owed money";
        }

        if(amountCents > Math.abs(payer.balance) || amountCents > recipient.balance) {
            return "The settlement amount exceeds the outstanding balance";
        }

        return "";
    }

    function handleSettlementSubmit(event) {
        event.preventDefault();

        const data = {
            householdId: el.settlementHousehold.value,
            payerId: el.payer.value,
            recipientId: el.recipient.value,
            amount: Number(el.amount.value),
            paymentDate: el.paymentDate.value,
            paymentMethod: el.paymentMethod.value,
            status: el.settlementStatus.value,
            notes: el.notes.value.trim()
        };

        const error = validateSettlement(data);
        if(error) {
            el.formMessage.textContent = error;
            return;
        }

        const now = new Date().toISOString();
        const settlement = {
            id: editingSettlementId || ("settlement-" + Date.now()),
            ...data,
            payerName: getMemberName(data.payerId),
            recipientName: getMemberName(data.recipientId),
            createdAt: editingSettlementId ? settlements.find(item => item.id === editingSettlementId)
            ?.createdAt || now : now,
            updatedAt: now
        };

        if(editingSettlementId) {
            settlements = settlements.map(item => item.id === editingSettlementId ? settlement:item)
        } else {
            settlements.push(settlement);
        }

        saveArray(SETTLEMENTS_KEY, settlements);
        closeSettlementModal();
        renderAll();
    }

    // View Settlement Details
    function viewSettlement(id) {
        const settlement = settlements.find(item => item.id === id);
        if(!settlement) return;

        const household = getHousehold(settlement.householdId);

        el.detailsContent.innerHTML = `
        <div class = "st-detail-item">
            <span>Household</span>
            <strong>${escapeHTML(household?.name || "Unknown")}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Paid By</span>
            <strong>${escapeHTML(settlement.payerName)}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Received By</span>
            <strong>${escapeHTML(settlement.recipientName)}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Amount</span>
            <strong>${escapeHTML(settlement.amount)}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Payment Date</span>
            <strong>${escapeHTML(settlement.paymentDate)}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Payment Method</span>
            <strong>${escapeHTML(settlement.paymentMethod)}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Status</span>
            <strong>${escapeHTML(settlement.status)}</strong>
        </div>

        <div class = "st-detail-item">
            <span>Notes</span>
            <p>${escapeHTML(settlement.notes || "No notes added.")}</p>
        </div>
        `;
        el.detailsModal.style.display = "flex";
    }

    // Delete Settlement
    function deleteSettlement(id) {
        const settlement = settlements.find(item => item.id === id);
        if(!settlement) return;

        const confirmed = confirm(`Delete this settlement of ${formatMoney(settlement.amount)}?`);
        if(!confirmed) return;

        settlements = settlements.filter(item => item.id !== id);

        saveArray(SETTLEMENTS_KEY, settlements);
        renderAll();
    }

    // Event Listeners
    el.householdSelector.addEventListener("change", () => {
        selectedHouseholdId = el.householdSelector.value;
        localStorage.setItem(SELECTED_HOUSEHOLD_KEY, selectedHouseholdId);

        renderAll();
    });

    el.settlementHousehold.addEventListener("change", function() {
        renderSettlementParticipants(this.value);
    });

    el.recordButton.addEventListener("click", () => {
        openSettlementModal();
    });

    el.closeModal.addEventListener("click", closeSettlementModal);
    el.cancelSettlement.addEventListener("click", closeSettlementModal);
    el.form.addEventListener("submit", handleSettlementSubmit);
    el.closeDetailsModal.addEventListener("click", closeDetailsModal);
    el.closeDetailsButton.addEventListener("click", closeDetailsModal);
    el.search.addEventListener("input", renderHistory);
    el.statusFilter.addEventListener("change", renderHistory);
    el.dateFilter.addEventListener("change", renderHistory);
    el.tableBody.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if(!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;
        if(action === "view") {
            viewSettlement(id);
        }

        if(action === "edit") {
            const settlement = settlements.find(item => item.id === id);
            if(settlement) {
                openSettlementModal(null, settlement);
            }
        }

        if(action === "delete") {
            deleteSettlement(id);
        }
    });

    function renderAll() {
        households = loadArray(HOUSEHOLDS_KEY);
        roommates = loadArray(ROOMMATES_KEY);
        settlements = loadArray(SETTLEMENTS_KEY);
        expenses = loadArray(EXPENSES_KEY);
        settings = loadSettings();

        renderBalances();
        renderHistory();
        renderHouseholdSelector();
        renderSuggestion();
        renderSettlementHouseholdOptions();
        renderSettlementParticipants();
    }

    // Update the page when another browser tab/page changes the data
    window.addEventListener("storage", event => {
        const relevantKeys = [
            EXPENSES_KEY, HOUSEHOLDS_KEY, ROOMMATES_KEY, SETTLEMENTS_KEY, SETTINGS_KEY
        ];

        if(relevantKeys.includes(event.key)) {
            renderAll();
        }
    });

    renderAll();

})(); 


/*========================================
    ROOMIEBUDGET - MY BUDGET MANAGEMENT
=========================================*/

(function() {
    "use strict";

    // Only run on the My Budget page.
    const page = document.querySelector(".mb-app-container");
    if(!page) return;

    // Local Storage Keys
    const BUDGET_KEY = "roomieBudgets";
    const ALLOCATIONS_KEY = "roomieBudgetAllocations";
    const EXPENSES_KEY = "roomieExpenses";
    const CATEGORIES_KEY = "roomieCategories";
    const SETTINGS_KEY = "roomieBudgetSettings";
    const SELECTED_BUDGET_KEY = "roomieSelectedBudget";

    // Page Elements
    const el = {
        // Budget controls
        budgetSelector: document.getElementById("mbBudgetSelector"),
        periodSelector: document.getElementById("mbPeriodSelector"),
        currentPeriod: document.getElementById("mbCurrentPeriod"),
        createBudgetBtn: document.getElementById("mbCreateBudgetBtn"),
        manageBudgetsBtn: document.getElementById("mbManageBudgetsBtn"),

        // Summary cards
        totalBudget: document.getElementById("mbTotalBudget"),
        totalSpent: document.getElementById("mbTotalSpent"),
        remainingBudget: document.getElementById("mbRemainingBudget"),
        budgetUtilization: document.getElementById("mbBudgetUtilization"),

        // Overall Progress
        budgetStatus: document.getElementById("mbBudgetStatus"),
        overallProgressBar: document.getElementById("mbOverallProgressBar"),
        progressSpentLabel: document.getElementById("mbProgressSpentLabel"),
        progressTotalLabel: document.getElementById("mbProgressTotalLabel"),

        // Category allocations
        addAllocationBtn: document.getElementById("mbAddAllocationBtn"),
        emptyAddAllocationBtn: document.getElementById("mbEmptyAddAllocationBtn"),
        allocatedTotal: document.getElementById("mbAllocatedTotal"),
        unallocatedTotal: document.getElementById("mbUnallocatedTotal"),
        allocationList: document.getElementById("mbAllocationList"),
        allocationEmpty: document.getElementById("mbAllocationEmpty"),

        // Insights
        allocationInsight: document.getElementById("mbAllocationInsight"),
        spendingInsight: document.getElementById("mbSpendingInsight"),
        availabilityInsight: document.getElementById("mbAvailabilityInsight"),

        // Budget Modal
        budgetModal: document.getElementById("mbBudgetModal"),
        budgetModalTitle: document.getElementById("mbBudgetModalTitle"),
        closebudgetModal: document.getElementById("mbCloseBudgetModal"),
        budgetForm: document.getElementById("mbBudgetForm"),
        cancelBudget: document.getElementById("mbCancelBudget"),
        budgetName: document.getElementById("mbBudgetName"),
        budgetPeriod: document.getElementById("mbBudgetPeriod"),
        budgetAmount: document.getElementById("mbBudgetAmount"),
        budgetStartDate: document.getElementById("mbBudgetStartDate"),
        budgetEndDate: document.getElementById("mbBudgetEndDate"),
        budgetDescription: document.getElementById("mbBudgetDescription"),
        budgetFormMessage: document.getElementById("mbBudgetFormMessage"),
        saveBudgetBtn: document.getElementById("mbSaveBudget"),

        // Allocation modal
        allocationModal: document.getElementById("mbAllocationModal"),
        allocationModalTitle: document.getElementById("mbAllocationModalTitle"),
        closeAllocationModal: document.getElementById("mbCloseAllocationModal"),
        allocationForm: document.getElementById("mbAllocationForm"),
        cancelAllocation: document.getElementById("mbCancelAllocation"),
        allocationCategory: document.getElementById("mbAllocationCategory"),
        allocationAmount: document.getElementById("mbAllocationAmount"),
        allocationHelp: document.getElementById("mbAllocationHelp"),
        allocationFormMessage: document.getElementById("mbAllocationFormMessage"),
        saveAllocationBtn: document.getElementById("mbSaveAllocation")
    };

    // Page Data
    let budgets = [];
    let allocations = [];
    let expenses = [];
    let categories = [];
    let settings = {};
    let selectedBudgetId = null;
    let editingBudgetId = null;
    let editingAllocationId = null;

    // General Helpers
    function loadArray(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key)) || [];
            return Array.isArray(data) ? data:[];
        } catch (error) {
            console.error(`Could not load ${key}:`, error);
            return [];
        }
    }

    function saveArray(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function loadSettings() {
        try {
            return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
        } catch(error) {
            console.error("Could not load settings", error);
            return {};
        }
    }

    function loadData() {
        budgets = loadArray(BUDGET_KEY);
        allocations = loadArray(ALLOCATIONS_KEY);
        expenses = loadArray(EXPENSES_KEY);
        categories = loadArray(CATEGORIES_KEY);
        settings = loadSettings();

        selectedBudgetId = localStorage.getItem(SELECTED_BUDGET_KEY);
    }

    function createId() {
        if(crypto.randomUUID) {
            return crypto.randomUUID();
        }
        return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        })[character]);
    }

    function roundMoney(amount) {
        return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
    }

    function formatMoney(amount) {
        const currency = settings.currency || "KES";
        try{
            return new Intl.NumberFormat("en-KE", {
                style: "currency", currency: currency, minimumFractionDigits: 2, maximumFractionDigits: 2
            }).format(Number(amount) || 0);
        } catch(error) {
            return `${currency} ${(Number(amount) || 0).toFixed(2)}`;
        }
    }

    function parseDate(dateString) {
        if(!dateString) return null;
        const date = new Date(`${dateString}T00:00:00`);
        return Number.isNaN(date.getTime())?null:date;
    }

    function formatDate(dateString) {
        const date = parseDate(dateString);
        if(!date) return "Not specified";
        return date.toLocaleDateString("en-KE", {
            day: "numeric", month: "short", year: "numeric"
        });
    }

    function getTodayString() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return`${year}-${month}-${day}`;
    }

    function showMessage(element, message, type="error") {
        if(!element) return;
        element.textContent = message;
        element.className = `mb-form-message ${type}`;
        element.style.display = "block";
    }

    function clearMessage(element) {
        if(!element) return;
        element.textContent = "";
        element.style.display = "none";
    }

    // Budget Date helpers
    function getDefaultDateRange(period) {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const day = today.getDate();

        let start;
        let end;

        switch(period) {
            case "day":
                start = new Date(year, month, day);
                end = new Date(year, month, day);
                break;

            case "week": {
                const dayOfWeek = today.getDay();
                const difference = dayOfWeek === 0? -6: 1-dayOfWeek;

                start = new Date(year, month, day + difference);
                end = new Date(year, month, day + difference + 6);
                break;
            }

            case "month":
                start = new Date(year, month, 1);
                end = new Date(year, month + 1, 0);
                break;

            case "year":
                start = new Date(year, 0, 1);
                end = new Date(year, 11, 31);
                break;

            case "semester":
                // Semester dates should be entered using the semester configuration  in Settings.
                return {
                    startDate: "", endDate: ""
                };
                default:
                    return {
                        startDate: "", endDate: ""
                    };
        }

        function toDateString(date) {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, "0");
            const d = String(date.getDate()).padStart(2, "0");

            return `${y}-${m}-${d}`;
        }

        return {
            startDate: toDateString(start), endDate: toDateString(end) 
        };
    }

    function getPeriodLabel(period) {
        const labels = {
            day: "Daily", week: "Weekly", month: "Monthly", semester: "Semester", year: "Annually"
        };
        return labels[period] || period;
    }

    function getBudgetPeriodText(budget) {
        return `${formatDate(budget.startDate)} - ${formatDate(budget.endDate)}`;
    }

    function isDateWithinBudget(dateString, budget) {
        const date = parseDate(dateString);
        const start = parseDate(budget.startDate);
        const end = parseDate(budget.endDate);

        if(!date || !start || !end) return false;
        return date >= start && date <= end;
    }

    function getBudgetById(id) {
        return budgets.find(budget => budget.id === id) || null;
    }

    function getSelectedBudget() {
        return getBudgetById(selectedBudgetId);
    }

    // Modal Management
    function openModal(modal) {
        if(!modal) return;
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeModal(modal) {
        if(!modal) return;
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");

        if(!document.querySelector(".mb-modal.is-open")) {
            document.body.style.overflow = "";
        }
    }

    function closeAllModals() {
        closeModal(el.budgetModal);
        closeModal(el.allocationModal);
    }

    // Budget Selector
    function renderBudgetSelector() {
        if(!el.budgetSelector) return;
        const selectedPeriod = el.periodSelector?.value || "month";
        const filteredBudgets = budgets.filter(budget => budget.period === selectedPeriod && budget.status !== "archived");

        if(filteredBudgets.length === 0) {
            el.budgetSelector.innerHTML = `<option value="">No budget available</option>`;
            selectedBudgetId = null;
            localStorage.removeItem(SELECTED_BUDGET_KEY);

            return;
        }

        const options = filteredBudgets.map(budget => `
            <option value="${escapeHTML(budget.id)}">
                ${escapeHTML(budget.name)}
            </option>
        `).join("");
        
        el.budgetSelector.innerHTML = `<option value="">Select a budget</option> ${options}`;
        const savedId = localStorage.getItem(SELECTED_BUDGET_KEY);
        
        const preferredId = selectedBudgetId || savedId;
        const matchingBudget = filteredBudgets.find(budget => budget.id === preferredId);
        selectedBudgetId = matchingBudget ?matchingBudget.id:filteredBudgets[0].id;
        el.budgetSelector.value = selectedBudgetId;
        localStorage.setItem(SELECTED_BUDGET_KEY, selectedBudgetId);
    }

    function handleBudgetSelection() {
        selectedBudgetId = el.budgetSelector.value || null;
        if(selectedBudgetId) {
            localStorage.setItem(SELECTED_BUDGET_KEY, selectedBudgetId);
        } else {
            localStorage.removeItem(SELECTED_BUDGET_KEY);
        }

        renderBudgetPage();
    }

    // Budget Modal
    function resetBudgetForm() {
        if(!el.budgetForm) return;
        el.budgetForm.reset();
        editingBudgetId = null;
        clearMessage(el.budgetFormMessage);

        if(el.budgetModalTitle) {
            el.budgetModalTitle.textContent = "Create Budget";
        }

        if(el.saveBudgetBtn) {
            el.saveBudgetBtn.textContent = "Save Budget";
        }
    }

    function openCreateBudgetModal() {
        resetBudgetForm();

        const period = el.periodSelector?.value || "month";
        const dateRange = getDefaultDateRange(period);
        if(el.budgetPeriod) {
            el.budgetPeriod.value = period;
        }

        if(el.budgetAmount) {
            el.budgetAmount.value = settings.defaultBudget || "";
        }

        if(el.budgetStartDate) {
            el.budgetStartDate.value = dateRange.startDate;
        }

        if(el.budgetEndDate) {
            el.budgetEndDate.value = dateRange.endDate;
        }

        openModal(el.budgetModal);
    }

    function openEditBudgetModal() {
        const budget = getSelectedBudget();
        if(!budget) {
            alert("Please select a budget first");
            return;
        }

        resetBudgetForm();
        editingBudgetId = budget.id;
        el.budgetName.value = budget.name;
        el.budgetPeriod.value = budget.period;
        el.budgetAmount.value = budget.amount;
        el.budgetStartDate.value = budget.startDate;
        el.budgetEndDate.value = budget.endDate;
        el.budgetDescription.value = budget.description || "";
        el.budgetModalTitle.textContent = "Edit Budget";
        el.saveBudgetBtn.textContent = "Update Budget";

        openModal(el.budgetModal);
    }

    function validateBudget(data) {
        if(!data.name.trim()) {
            return "Please enter a budget name";
        }

        if (!data.period) {
            return "Please select a budget period";
        }

        if(!Number.isFinite(data.amount) || data.amount <= 0) {
            return "Enter a valid budget amount greater than zero";
        }

        const start = parseDate(data.startDate);
        const end = parseDate(data.endDate);

        if(!start || !end) {
            return "Please provide a valid budget start and end dates";
        }

        if(start > end) {
            return "The start date cannot be after the end date";
        }

        const duplicate = budgets.find(budget => {
            if(budget.id === editingBudgetId) return false;
            if(budget.status === "archived") return false;
            if(budget.period !== data.period) return false;
            const existingStart = parseDate(budget.startDate);
            const existingEnd = parseDate(budget.endDate);
            if(!existingStart || !existingEnd) return false;

            // Prevent overlapping active budgets of the same period
            return start <= existingEnd && end >= existingStart;
        });
        if(duplicate) {
            return `An active ${getPeriodLabel(data.period).toLowerCase()} budget already covers part of these dates`;
        }

        return "";
    }

    function handleBudgetSubmit(event) {
        event.preventDefault();

        const data = {
            name: el.budgetName.value.trim(),
            period: el.budgetPeriod.value,
            amount: roundMoney(Number(el.budgetAmount.value)),
            startDate: el.budgetStartDate.value,
            endDate: el.budgetEndDate.value,
            description: el.budgetDescription.value.trim()
        };

        const error = validateBudget(data);
        if(error) {
            showMessage(el.budgetFormMessage, error);
            return;
        }

        const now = new Date().toISOString();
        if(editingBudgetId) {
            const index = budgets.findIndex(budget => budget.id === editingBudgetId);
            if(index === -1) return;

            budgets[index] = {...budgets[index], ...data, updatedAt: now};
            selectedBudgetId = editingBudgetId;
        } else {
            const newBudget = {
                id: createId(),
                ...data, 
                status:"active",
                createdAt: now,
                updatedAt: now
            };

            budgets.push(newBudget);
            selectedBudgetId = newBudget.id;
        }

        saveArray(BUDGET_KEY, budgets);
        closeModal(el.budgetModal);
        
        resetBudgetForm();
        loadData();
        renderBudgetSelector();
        renderBudgetPage();

    }

    // Budget period changes
    function handleBudgetPeriodChange() {
        const period = el.budgetPeriod.value;
        const dateRange = getDefaultDateRange(period);
        if(el.budgetStartDate) {
            el.budgetStartDate.value = dateRange.startDate;
        }

        if(el.budgetEndDate) {
            el.budgetEndDate.value = dateRange.endDate;
        }
    }

    // Category allocation modal
    function getAvailableCategories() {
        return categories.filter(category => {
            const validType = category.type === "personal" || category.type ==="both";

            return validType && category.archived !== true;
        });
    }

    function renderAllocationCategories() {
        if(!el.allocationCategory) return;

        const availableCategories = getAvailableCategories();
        if(availableCategories.length === 0) {
            el.allocationCategory.innerHTML = `<option value = "">No personal categories available</option>`;

            return;
        }

        const budget = getSelectedBudget();
        const options = availableCategories.map(category => `
            <option value = "${escapeHTML(category.id)}">${escapeHTML(category.name)}</option>    
        `).join("");
        
        el.allocationCategory.innerHTML = `<option value = "">Select a category</option>${options}`;
        if(editingAllocationId) {
            const allocation = allocations.find(item => item.id === editingAllocationId);
            if(allocation) {
                el.allocationCategory.value = allocation.categoryId;
            }

            return;
        }

        // Select the first category that has not already been allocated
        if(budget) {
            const usedCategoryIds = allocations.filter(item => item.budgetId === budget.id).map(item => item.categoryId);
            const available = availableCategories.find(category => !usedCategoryIds.includes(category.id));
            if(available) {
                el.allocationCategory.value = available.id;
            }
        }
    }

    function resetAllocationForm() {
        if(!el.allocationForm) return;
        el.allocationForm.reset();
        editingAllocationId = null;
        clearMessage(el.allocationFormMessage);
        if(el.allocationModalTitle) {
            el.allocationModalTitle.textContent = "Add categoty allocation";
        }

        if(el.saveAllocationBtn) {
            el.saveAllocationBtn.textContent = "Save allocation";
        }
    }

    function openCreateAllocationModal() {
        const budget = getSelectedBudget();
        if(!budget) {
            alert("Create or select a budget before adding allocations");
            return;
        }

        resetAllocationForm();
        renderAllocationCategories();
        if(el.allocationHelp) {
            el.allocationHelp.textContent = `Available budget: ${formatMoney(budget.amount)}`;
        }

        openModal(el.allocationModal);
    }

    function openEditAllocationModal(allocationId) {
        const allocation = allocations.find(item => item.id === allocationId);
        if(!allocation) return;

        const budget = getSelectedBudget();
        if(!budget || allocation.budgetId !== budget.id) return;

        resetAllocationForm();
        editingAllocationId = allocation.id;
        renderAllocationCategories();
        el.allocationCategory.value = allocation.categoryId;
        el.allocationAmount.value = allocation.amount;
        el.allocationModalTitle.textContent = "Edit Category Allocation";
        el.saveAllocationBtn.textContent = "Update Allocation";
        if(el.allocationHelp) {
            el.allocationHelp.textContent = `Budget amount: ${formatMoney(budget.amount)}`;
        }

        openModal(el.allocationModal);
    } 

    function validateAllocation(data) {
       const budget = getSelectedBudget();
       if(!budget) {
        return "Please select a budget first";
       }

       if(!data.categoryId) {
        return "Please select a category";
       }

       if(!Number.isFinite(data.amount) || data.amount <= 0) {
        return "Enter a valid allocation greater than zero";
       }

       const categoryExists = getAvailableCategories().some(category => category.id === data.categoryId);
       if(!categoryExists) {
        return "The selected category is not available";
       }

       const duplicate = allocations.find(allocation => allocation.budgetId === budget.id && allocation.categoryId === data.categoryId && allocation.id !== editingAllocationId);
       if(duplicate) {
        return "This category already has an allocation in the selected budget";
       }

       const existingTotal = allocations
            .filter(allocation => allocation.budgetId === budget.id && allocation.id !== editingAllocationId)
            .reduce((total, allocation) => {
                return total + Number(allocation.amount || 0);
            }, 0);

        if(roundMoney(existingTotal + data.amount) > Number(budget.amount)) {
            return "Your allocation cannot exceed the total budget amount";
        }
        
        return "";
    }

    function handleAllocationSubmit(event) {
        event.preventDefault();
        const data = {
            categoryId: el.allocationCategory.value, 
            amount: roundMoney(Number(el.allocationAmount.value))
        };
        const error = validateAllocation(data);
        if(error) {
            showMessage(el.allocationFormMessage, error);
            return;
        }

        const budget = getSelectedBudget();
        const now = new Date().toISOString();
        if(editingAllocationId) {
            const index = allocations.findIndex(allocation => allocation.id === editingAllocationId);
            if(index === -1) return;
            allocations[index] = {
                ...allocations[index], ...data, updatedAt: now
            };
        } else {
            allocations.push({
                id: createId(),
                budgetId: budget.id,
                ...data,
                createdAt: now,
                updatedAt: now
            });
        }

        saveArray(ALLOCATIONS_KEY, allocations);
        closeModal(el.allocationModal);
        loadData();
        renderBudgetPage();
        resetAllocationForm();
    }

    // Allocation Management
    function deleteAllocation(allocationId) {
        const allocation = allocations.find(item => item.id === allocationId);
        if(!allocation) return;

        const confirmed = confirm("Are you sure you want to remove this category allocation?");
        if(!confirmed) return;

        allocations = allocations.filter(item => item.id !== allocationId);

        saveArray(ALLOCATIONS_KEY, allocations);
        renderBudgetPage();
    }

    function getBudgetAllocation(budgetId) {
        return allocations.filter(allocation => allocation.budgetId === budgetId);
    }

    function getCategoryById(categoryId) {
        return categories.find(category => category.id === categoryId) || null;
    }

    // Personal expense calculations
    function getBudgetExpenses(budget) {
        if(!budget) return[];
        return expenses.filter(expense => {
            return(expense.type === "personal" && isDateWithinBudget(expense.date, budget));
        });
    }

    function getTotalSpent(budget) {
        return roundMoney(getBudgetExpenses(budget).reduce((total, expense) => total + Number(expense.amount || 0), 0));
    }

    function getCategorySpent(budget, categoryId) {
        return roundMoney(getBudgetExpenses(budget)
            .filter(expense => expense.categoryId === categoryId)
            .reduce((total, expense) => total + Number(expense.amount || 0), 0));
    }

    function getTotalAllocated(budgetId) {
        return roundMoney(getBudgetAllocation(budgetId).reduce((total, allocation) => total + Number(allocation.amount || 0), 0));
    }

    // Summary Cards
    function renderSummary(budget) {
        if(!budget) {
            if(el.totalBudget) el.totalBudget.textContent = formatMoney(0);
            if(el.totalSpent) el.totalSpent.textContent = formatMoney(0);
            if(el.remainingBudget) el.remainingBudget.textContent = formatMoney(0);
            if(el.budgetUtilization) el.budgetUtilization.textContent = "0%";

            return;
        }

        const totalBudget = Number(budget.amount) || 0;
        const totalSpent = getTotalSpent(budget);
        const remaining = roundMoney(totalBudget - totalSpent);
        const utilization = totalBudget > 0 ?(totalSpent/totalBudget) * 100 :0;
        if(el.totalBudget) {
            el.totalBudget.textContent = formatMoney(totalBudget);
        }

        if(el.totalSpent) {
            el.totalSpent.textContent = formatMoney(totalSpent);
        }

        if(el.remainingBudget) {
            el.remainingBudget.textContent = formatMoney(remaining);
        }

        if(el.budgetUtilization) {
            el.budgetUtilization.textContent = `${Math.round(utilization)}%`;
        }
    }
    
    // Overall Budget Progress
    function renderOverallProgress(budget) {
        if(!budget){
            if(el.budgetStatus) {
                el.budgetStatus.textContent = "No active budget";
            }

            if(el.overallProgressBar) {
                el.overallProgressBar.style.width = "0%";
            }

            if(el.progressSpentLabel) {
                el.progressSpentLabel.textContent = formatMoney(0);
            }

            if(el.progressTotalLabel) {
                el.progressTotalLabel.textContent = formatMoney(0);
            }

            return;
        }

        const totalBudget = Number(budget.amount) || 0;
        const totalSpent = getTotalSpent(budget);
        const percentage = totalBudget > 0 ?(totalSpent/totalBudget) * 100 :0;
        const displayPercentage = Math.min(percentage, 100);
        if(el.overallProgressBar) {
            el.overallProgressBar.style.width = `${displayPercentage}%`;
            el.overallProgressBar.classList.toggle("over-budget", percentage > 100);
        }

        if(el.progressSpentLabel) {
            el.progressSpentLabel.textContent = `${formatMoney(totalSpent)} spent`;
        }

        if(el.progressTotalLabel) {
            el.progressTotalLabel.textContent = `${formatMoney(totalBudget)} budget`;
        }

        if(el.budgetStatus) {
            if(percentage > 100) {
                el.budgetStatus.textContent = "Over budget";
            } else if(percentage >= 80) {
                el.budgetStatus.textContent = "Budget nearly exhausted";
            } else if(percentage >= 50) {
                el.budgetStatus.textContent = "Moderate spending";
            } else {
                el.budgetStatus.textContent = "Within budget";
            }
        }
    }

    // Category allocation display
    function renderAllocation(budget) {
        if(!el.allocationList) return;
        if(!budget) {
            el.allocationList.innerHTML = "";
            if(el.allocationEmpty) {
                el.allocationEmpty.style.display = "block";
            }
            if(el.allocatedTotal) el.allocatedTotal.textContent = formatMoney(0);
            if(el.unallocatedTotal) el.unallocatedTotal.textContent = formatMoney(0);
            return;
        }

        const budgetAllocations = getBudgetAllocation(budget.id);
        const allocatedTotal = getTotalAllocated(budget.id);
        const unallocatedTotal = roundMoney(Number(budget.amount) - allocatedTotal);
        if(el.allocatedTotal) {
            el.allocatedTotal.textContent = formatMoney(allocatedTotal);
        }

        if(el.unallocatedTotal) {
            el.unallocatedTotal.textContent = formatMoney(unallocatedTotal);
        }

        if(budgetAllocations.length === 0) {
            el.allocationList.innerHTML = "";
            if(el.allocationEmpty) {
                el.allocationEmpty.style.display = "block";
            }

            return;
        }

        if(el.allocationEmpty) {
            el.allocationEmpty.style.display = "none";
        }

        el.allocationList.innerHTML = budgetAllocations.map(allocation => {
            const category = getCategoryById(allocation.categoryId);
            const categoryName = category ?category.name :"Unavailable category";
            const spent = getCategorySpent(budget, allocation.categoryId);
            const amount = Number(allocation.amount) || 0;
            const remaining = roundMoney(amount - spent);
            const percentage = amount > 0 ?(spent/amount) * 100 :0;

            return `
                <div class="mb-allocation-item" data-allocation-id="${escapeHTML(allocation.id)}">
                    <div class="mb-allocation-heading">
                        <div class="mb-allocation-category">
                            <strong>${escapeHTML(categoryName)}</strong>
                            <span>${formatMoney(amount)} allocated</span>
                        </div>

                        <div class="mb-allocation-actions">
                            <button type="button" class="mb-edit-allocation" data-action="edit" data-id="${escapeHTML(allocation.id)}" aria-label="Edit ${escapeHTML(categoryName)} allocation">
                                Edit
                            </button>

                            <button type="button" class="mb-delete-allocation" data-action="delete" data-id="${escapeHTML(allocation.id)}" aria-label="Delete ${escapeHTML(categoryName)} allocation">
                                Delete
                            </button>
                        </div>
                    </div>

                    <div class="mb-allocation-progress">
                        <div class="mb-allocation-progress-fill" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>

                    <div class="mb-allocation-footer">
                        <span>${formatMoney(spent)} spent</span>
                        <span>${formatMoney(remaining)} remaining</span>
                    </div>
                </div>
                `;
        }).join("");
    }

    // Budget Insights
    function renderInsights(budget) {
        if(!budget) {
            if(el.allocationInsight) {
                el.allocationInsight.textContent = "Create a budget to view your allocation insights";
            }
            if(el.spendingInsight) {
                el.spendingInsight.textContent = "Your spending insights will appear here";
            }
            if(el.availabilityInsight) {
                el.availabilityInsight.textContent = "Your remaining budget eill appear here";
            }

            return
        }

        const totalBudget = Number(budget.amount) || 0;
        const totalSpent = getTotalSpent(budget);
        const totalAllocated = getTotalAllocated(budget.id);
        const remaining = roundMoney(totalBudget - totalSpent);
        const unallocated = roundMoney(totalBudget - totalAllocated);
        const utilization = totalBudget > 0 ?(totalSpent/totalBudget) * 100 :0;
        if(el.allocationInsight) {
            if(unallocated > 0) {
                el.allocationInsight.textContent = `${formatMoney(unallocated)} of your budget has not been allocated to categories`;
            } else {
                el.allocationInsight.textContent = "Your entire budget has been allocated";
            }
        }

        if(el.spendingInsight) {
            if(utilization > 100) {
                el.spendingInsight.textContent = `You have exceeded your budget by ${formatMoney(Math.abs(remaining))}`;
            } else if(utilization >= 80) {
                el.spendingInsight.textContent = `You have used ${Math.round(utilization)}% of your budget. Monitor your remaining spending`;
            } else {
                el.spendingInsight.textContent = `You have used ${Math.round(utilization)}% of your budget so far`;
            }
        }

        if(el.availabilityInsight) {
            if(remaining >=0) {
                el.availabilityInsight.textContent = `${formatMoney(remaining)} remains available in your budget`;
            } else {
                el.availabilityInsight.textContent = `You are over budget by ${formatMoney(Math.abs(remaining))}`;
            }
        }
    }

    // Current period display
    function renderCurrentPeriod(budget) {
        if(!el.currentPeriod) return;
        if(!budget) {
            el.currentPeriod.textContent = "No active budget";
            return;
        }
        
        el.currentPeriod.textContent = getBudgetPeriodText(budget);
    }

    // Main Page rendering
    function renderBudgetPage() {
        const budget = getSelectedBudget();
        renderSummary(budget);
        renderOverallProgress(budget);
        renderAllocation(budget);
        renderCurrentPeriod(budget);
        renderInsights(budget);
        if(el.addAllocationBtn) {
            el.addAllocationBtn.disabled = !budget;
        }
        if(el.emptyAddAllocationBtn) {
            el.emptyAddAllocationBtn.disabled = !budget;
        }
        if(el.manageBudgetsBtn) {
            el.manageBudgetsBtn.disabled = !budget;
        }
    }

    // Budget Initialization
    function initializeBudgetPage() {
        loadData();
        const savedPeriod = settings.defaultPeriod || "month";
        if(el.periodSelector) {
            const availablePeriods = Array.from(el.periodSelector.options).map(option => option.value);
            if(availablePeriods.includes(savedPeriod)) {
                el.periodSelector.value = savedPeriod;
            }
        }

        renderBudgetSelector();
        renderBudgetPage();
    }

    // Event listeners
    // Create budget
    el.createBudgetBtn?.addEventListener("click", function() {
        openCreateBudgetModal();
    });

    // Edit selected budget
    el.manageBudgetsBtn?.addEventListener("click", function() {
        if(!selectedBudgetId) {
            alert("Please create or select a budget first");
            return;
        }
        openEditBudgetModal(selectedBudgetId);
    });

    // Change selected budget
    el.budgetSelector?.addEventListener("change", function() {
        handleBudgetSelection();
    });

    // Change budget period filter
    el.periodSelector?.addEventListener("change", function() {
        renderBudgetSelector();
        renderBudgetPage();
    });

    // Budget form submission
    el.budgetForm?.addEventListener("submit", handleBudgetSubmit);

    // Budget period selection inside modal
    el.budgetPeriod?.addEventListener("change", handleBudgetPeriodChange);

    // Close budget modal
    el.closebudgetModal?.addEventListener("click", function() {
        closeModal(el.budgetModal);
    });

    el.cancelBudget?.addEventListener("click", function() {
        closeModal(el.budgetModal);
    });

    // Close allocation modal
    el.cancelAllocation?.addEventListener("click", function() {
        closeModal(el.allocationModal);
    });

    // Close modals using their overlays
    el.budgetModal?.addEventListener("click", function(event) {
        if(event.target.matches("[data-close-budget-modal]")) {
            closeModal(el.budgetModal);
        }
    });

    el.allocationModal?.addEventListener("click", function(event) {
        if(event.target.matches("[data-close-allocation-modal]")) {
            closeModal(el.allocationModal);
        }
    });

    // Escape key closes open modals
    document.addEventListener("keydown", function(event) {
        if(event.key === "Escape") {
            closeAllModals();
        }
    });

    // Add category allocation
    el.addAllocationBtn?.addEventListener("click", function() {
        openCreateAllocationModal();
    });

    el.emptyAddAllocationBtn?.addEventListener("click", function() {
        openCreateAllocationModal();
    });

    // Allocation form submission
    el.allocationForm?.addEventListener("submit", handleAllocationSubmit);

    // Edit/delete allocations using event delegation
    el.allocationList?.addEventListener("click", function(event) {
        const button = event.target.closest("[data-action]");
        if(!button) return;
        const action = button.dataset.action;
        const allocationId = button.dataset.id;
        if(action === "edit") {
            openEditAllocationModal(allocationId);
        }
        if(action === "delete") {
            deleteAllocation(allocationId);
        }
    });

    // Cross-tab storage updates
    window.addEventListener("storage", function(event) {
        const relevantKeys = [BUDGET_KEY, ALLOCATIONS_KEY, EXPENSES_KEY, CATEGORIES_KEY, SETTINGS_KEY];
        if(relevantKeys.includes(event.key)) {
            loadData();
            renderBudgetPage();
            renderBudgetSelector();
        }
    });

    //Start the module
    initializeBudgetPage();

})();