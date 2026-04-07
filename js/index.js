// Hàm rút gọn lấy/lưu dữ liệu LocalStorage
const getData = (key) => JSON.parse(localStorage.getItem(key)) || [];
const saveData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Hàm format và xử lý tiền tệ
function formatCurrency(amount) {
  return amount.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
  });
}

function formatInputCurrency(e) {
  let value = e.target.value.replace(/\D/g, "");
  if (value === "") {
    e.target.value = "";
    return;
  }
  e.target.value = Number(value).toLocaleString("vi-VN");
}

// Toast Message
const toastContainer = document.getElementById("toast-container");
const toastDetails = {
  success: {
    icon: "fa-solid fa-circle-check",
    title: "Thành công",
    defaultText: "Lưu thành công!",
  },
  error: {
    icon: "fa-solid fa-circle-xmark",
    title: "Lỗi",
    defaultText: "Lỗi dữ liệu!",
  },
  warning: {
    icon: "fa-solid fa-triangle-exclamation",
    title: "Cảnh báo",
    defaultText: "Cảnh báo thao tác!",
  },
};

const createToast = (type, message) => {
  toastContainer.innerHTML = "";
  const toast = document.createElement("div");
  toast.className = `toast-message ${type}`;
  toast.innerHTML = `
    <div class="toast-icon"><i class="${toastDetails[type].icon}"></i></div>
    <div class="toast-content">
      <div class="toast-title">${toastDetails[type].title}</div>
      <div class="toast-text">${message || toastDetails[type].defaultText}</div>
    </div>
    <div class="toast-close" onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></div>
    <div class="toast-progress"></div>
  `;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
};

// Kiểm tra đăng nhập & tạo dữ liệu mẫu
const currentUserString = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUserString) {
  window.location.href = "./pages/login.html";
}

const currentUserId = currentUserString.id;
const currentUserFullName = currentUserString.fullName;

// Hiển thị tên user lên Header
const nameSpan = document.querySelector("#account .title-menu span");
if (nameSpan) nameSpan.innerText = currentUserFullName;

const sampleCategories = [
  {
    id: 1,
    userId: 1,
    name: "Tiền đi học",
    imageUrl: "đường dẫn ảnh",
    status: true,
  },
  {
    id: 2,
    userId: 1,
    name: "Tiền đi chơi",
    imageUrl: "đường dẫn ảnh",
    status: true,
  },
];

const sampleMonthly = [
  {
    id: 1,
    userId: 1,
    month: "2026-03",
    totalBudget: 5000000,
    categories: [{ id: 1, categoryId: 1, budget: 300000 }],
  },
  {
    id: 2,
    userId: 1,
    month: "2026-04",
    totalBudget: 5000000,
    categories: [{ id: 1, categoryId: 1, budget: 3000000 }],
  },
];

const sampleTransactions = [
  {
    id: 1,
    userId: 1,
    createDate: "2026-03",
    total: 150000,
    description: "Tiền đi chơi",
    categoryId: 1,
  },
  {
    id: 1,
    userId: 1,
    createDate: "2026-04",
    total: 200000,
    description: "Tiền đi chơi",
    categoryId: 1,
  },
];

if (!localStorage.getItem("categories")) {
  saveData("categories", sampleCategories);
}
if (!localStorage.getItem("monthlyCategories")) {
  saveData("monthlyCategories", sampleMonthly);
}
if (!localStorage.getItem("transactions")) {
  saveData("transactions", sampleTransactions);
}

// Quản lý menu tài khoản (đóng/mở & đăng xuất)
const clickAccount = document.getElementById("account");
const contentMenu = document.querySelector(".content-menu");
const confirm = document.querySelector(".confirm");

// menu
clickAccount.addEventListener("click", () =>
  contentMenu.classList.toggle("active"),
);
document.addEventListener("click", (event) => {
  if (!clickAccount.contains(event.target))
    contentMenu.classList.remove("active");
});

// Đăng xuất
document.getElementById("logout").addEventListener("click", () => {
  confirm.style.display = "flex";
  confirm.innerHTML = `<div class="confirm-content">
                <h3>Đăng xuất tài khoản?</h3>
                <div class="confirm-btn">
                    <button id="cancel">Hủy</button>
                    <button id="confirm-logout">Đăng xuất</button>
                </div>
            </div>`;

  document.getElementById("cancel").onclick = () => {
    confirm.style.display = "none";
    confirm.innerHTML = "";
  };
  document.getElementById("confirm-logout").onclick = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "./pages/login.html";
  };
});

// Quản lý ngân sách tổng quan
const dateEl = document.getElementById("date");
const budgetEl = document.getElementById("budget");
const saveBudgetBtn = document.getElementById("save-budget");
const remainingAmountEl = document.getElementById("remaining-amount");

// Set tháng hiện tại
const now = new Date();
dateEl.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

// format ô input budget
budgetEl.addEventListener("input", formatInputCurrency);

// thay đổi tháng
dateEl.addEventListener("change", () => {
  currentPage = 1; // Reset trang khi đổi tháng
  renderRemainingAmount();
  renderCategory();
  renderTransaction();
});

// Lưu Ngân sách tháng
saveBudgetBtn.addEventListener("click", () => {
  const selectedMonth = dateEl.value;
  const budgetValue = Number(budgetEl.value.replace(/\D/g, ""));

  if (!budgetValue || budgetValue < 0)
    return createToast("error", "Vui lòng nhập ngân sách hợp lệ!");

  let monthlyList = getData("monthlyCategories");
  const existingIndex = monthlyList.findIndex(
    (m) => m.userId === currentUserId && m.month === selectedMonth,
  );

  if (existingIndex !== -1) {
    if (budgetValue < monthlyList[existingIndex].totalBudget) {
      return createToast(
        "warning",
        "Ngân sách không được thấp hơn mức hiện tại!",
      );
    }
    monthlyList[existingIndex].totalBudget = budgetValue;
  } else {
    monthlyList.push({
      id:
        monthlyList.length > 0 ? monthlyList[monthlyList.length - 1].id + 1 : 1,
      userId: currentUserId,
      month: selectedMonth,
      totalBudget: budgetValue,
      categories: [],
    });
  }

  saveData("monthlyCategories", monthlyList);
  createToast(
    "success",
    `Đã lưu ngân sách: ${formatCurrency(budgetValue)} cho tháng ${selectedMonth}`,
  );
  renderRemainingAmount();
  err();
  renderStatistical();
});

// Hàm tính toán và hiển thị số dư
function renderRemainingAmount() {
  const selectedMonth = dateEl.value;
  if (!selectedMonth) return;

  const monthlyList = getData("monthlyCategories");
  const transactionsList = getData("transactions");

  const currentMonthData = monthlyList.find(
    (m) => m.userId === currentUserId && m.month === selectedMonth,
  );
  const totalBudget = currentMonthData
    ? Number(currentMonthData.totalBudget)
    : 0;

  budgetEl.value = totalBudget ? totalBudget.toLocaleString("vi-VN") : "";

  // Tính tiền đã tiêu trong tháng
  const totalExpense = transactionsList
    .filter(
      (t) =>
        t.userId === currentUserId && t.createDate.startsWith(selectedMonth),
    )
    .reduce((sum, t) => sum + Number(t.total), 0);

  const currentRemaining = totalBudget - totalExpense;

  remainingAmountEl.innerText = formatCurrency(currentRemaining);
  remainingAmountEl.style.color =
    currentRemaining < 0 ? "rgba(220, 38, 38, 1)" : "rgba(34, 197, 94, 1)";
}

// Quản lý danh mục chi tiêu (thêm, sửa, xóa)
const formCategory = document.getElementById("form-category");
const categoryNameEl = document.getElementById("category-name");
const rangeCategoryEl = document.getElementById("range-category");
const listCategoryEl = document.querySelector(".list-category");
const addCategoryBtn = document.getElementById("add-category");

let editCategoryId = null;

rangeCategoryEl.addEventListener("input", formatInputCurrency);

let renderCategory = () => {
  const selectedMonth = dateEl.value;
  if (!selectedMonth) return;

  const monthlyList = getData("monthlyCategories");
  const categoriesList = getData("categories");
  const transactionList = getData("transactions");

  const currentMonthData = monthlyList.find(
    (m) => m.userId === currentUserId && m.month === selectedMonth,
  );
  console.log(currentMonthData);

  listCategoryEl.innerHTML = "";

  if (
    currentMonthData &&
    currentMonthData.categories &&
    currentMonthData.categories.length > 0
  ) {
    const listHTML = currentMonthData.categories
      .filter((catItem) => {
        return categoriesList.some(
          (c) => c.id === catItem.categoryId && c.status,
        );
      })
      .map((catItem) => {
        const foundCategory = categoriesList.find(
          (c) => c.id === catItem.categoryId,
        );
        const catName = foundCategory ? foundCategory.name : "Danh mục Ẩn";

        return `
          <div class="item-category">
            <p>${catName} - Giới hạn: ${formatCurrency(catItem.budget)} </p>
            <div class="btn-category">
              <button class="edit-category" data-id="${catItem.id}">Sửa</button>
              <button class="delete-category" data-id="${catItem.id}">Xóa</button>
            </div>
          </div>
        `;
      })
      .join("");

    listCategoryEl.innerHTML =
      listHTML ||
      `<p style="text-align:center; padding:15px; color:gray; font-size:14px;">Chưa có danh mục nào cho tháng này.</p>`;
  } else {
    listCategoryEl.innerHTML = `<p style="text-align:center; padding:15px; color:gray; font-size:14px;">Chưa có danh mục nào cho tháng này.</p>`;
  }
};

// Form Thêm mới HOẶC Cập nhật
formCategory.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedMonth = dateEl.value;
  const nameValue = categoryNameEl.value.trim();
  const budgetValue = Number(rangeCategoryEl.value.replace(/\D/g, ""));

  if (!selectedMonth) return createToast("warning", "Vui lòng chọn tháng!");
  if (!nameValue || !budgetValue)
    return createToast("warning", "Vui lòng điền đủ thông tin!");

  let monthlyList = getData("monthlyCategories");
  let categoriesList = getData("categories");

  if (editCategoryId !== null) {
    // SỬA MỤC CÓ SẴN
    const currentMonthData = monthlyList.find(
      (m) => m.userId === currentUserId && m.month === selectedMonth,
    );
    if (currentMonthData) {
      const categoryToEdit = currentMonthData.categories.find(
        (c) => c.id === editCategoryId,
      );
      if (categoryToEdit) {
        const rootCatIndex = categoriesList.findIndex(
          (c) => c.id === categoryToEdit.categoryId,
        );
        if (rootCatIndex !== -1) categoriesList[rootCatIndex].name = nameValue;
        categoryToEdit.budget = budgetValue;
      }
    }
    createToast("success", "Sửa danh mục thành công!");

    // Tắt cờ hiệu
    editCategoryId = null;
    if (addCategoryBtn) addCategoryBtn.textContent = "Thêm danh mục";
  } else {
    // THÊM MỚI
    const newRootCat = {
      id:
        categoriesList.length > 0
          ? categoriesList[categoriesList.length - 1].id + 1
          : 1,
      userId: currentUserId,
      name: nameValue,
      imageUrl: "đường dẫn ảnh",
      status: true,
    };
    categoriesList.push(newRootCat);

    const existingIndex = monthlyList.findIndex(
      (m) => m.userId === currentUserId && m.month === selectedMonth,
    );

    if (existingIndex !== -1) {
      if (!monthlyList[existingIndex].categories)
        monthlyList[existingIndex].categories = [];
      monthlyList[existingIndex].categories.push({
        id:
          monthlyList[existingIndex].categories.length > 0
            ? monthlyList[existingIndex].categories[
                monthlyList[existingIndex].categories.length - 1
              ].id + 1
            : 1,
        categoryId: newRootCat.id,
        budget: budgetValue,
      });
    } else {
      monthlyList.push({
        id:
          monthlyList.length > 0
            ? monthlyList[monthlyList.length - 1].id + 1
            : 1,
        userId: currentUserId,
        month: selectedMonth,
        totalBudget: 0,
        categories: [{ id: 1, categoryId: newRootCat.id, budget: budgetValue }],
      });
    }
    createToast("success", "Thêm danh mục thành công!");
  }

  saveData("categories", categoriesList);
  saveData("monthlyCategories", monthlyList);

  categoryNameEl.value = "";
  rangeCategoryEl.value = "";
  renderCategory();
});

listCategoryEl.addEventListener("click", (e) => {
  const selectedMonth = dateEl.value;
  let monthlyList = getData("monthlyCategories");
  let categoriesList = getData("categories");
  const idClicked = Number(e.target.dataset.id);

  const currentMonthData = monthlyList.find(
    (m) => m.userId === currentUserId && m.month === selectedMonth,
  );
  if (!currentMonthData) return;

  //SỬA
  if (e.target.classList.contains("edit-category")) {
    const categoryToEdit = currentMonthData.categories.find(
      (c) => c.id === idClicked,
    );
    if (categoryToEdit) {
      editCategoryId = idClicked;
      if (addCategoryBtn) addCategoryBtn.textContent = "Lưu";

      rangeCategoryEl.value = Number(categoryToEdit.budget).toLocaleString(
        "vi-VN",
      );
      const rootCat = categoriesList.find(
        (c) => c.id === categoryToEdit.categoryId,
      );
      if (rootCat) categoryNameEl.value = rootCat.name;
    }
  }

  // XÓA
  if (e.target.classList.contains("delete-category")) {
    const categoryToDelete = currentMonthData.categories.find(
      (c) => c.id === idClicked,
    );
    if (categoryToDelete) {
      confirm.style.display = "flex";
      confirm.innerHTML = `<div class="confirm-content">
                <h3>Bạn chắc chắn muốn xóa chứ</h3>
                <div class="confirm-btn">
                    <button id="cancel">Hủy</button>
                    <button id="confirm-logout">Xác nhận</button>
                </div>
            </div>`;

      document.getElementById("cancel").onclick = () => {
        confirm.style.display = "none";
        // confirm.innerHTML = "";
      };
      document.getElementById("confirm-logout").onclick = () => {
        const rootCatIndex = categoriesList.findIndex(
          (c) => c.id === categoryToDelete.categoryId,
        );
        if (rootCatIndex !== -1) {
          categoriesList[rootCatIndex].status = false; // Xóa mềm

          saveData("categories", categoriesList);
          createToast("success", "Đã xóa danh mục!");
          renderCategory();
        }
        confirm.style.display = "none";
      };
    }
  }
});

const errTransaction = document.querySelector("#error");

function err() {
  if (!errTransaction) return;

  const transactions = getData("transactions");
  const categoriesList = getData("categories");
  const monthlyCategories = getData("monthlyCategories");
  const selectedMonth = dateEl.value;

  const currentMonthData = monthlyCategories.find(
    (m) => m.userId === currentUserId && m.month === selectedMonth,
  );

  // Nếu không có dữ liệu hoặc không có danh mục, ẩn vùng lỗi và thoát
  if (
    !currentMonthData ||
    !currentMonthData.categories ||
    currentMonthData.categories.length === 0
  ) {
    errTransaction.style.display = "none";
    errTransaction.innerHTML = "";
    return;
  }

  const errorMessages = currentMonthData.categories
    .filter((catItem) => {
      return categoriesList.some(
        (c) => c.id === catItem.categoryId && c.status,
      );
    })
    .map((catItem) => {
      const categoryInfo = categoriesList.find(
        (c) => c.id === catItem.categoryId,
      );
      const categoryName = categoryInfo
        ? categoryInfo.name
        : "Danh mục không tên";

      const totalSpent = transactions
        .filter(
          (t) =>
            t.userId === currentUserId &&
            t.createDate === selectedMonth &&
            t.categoryId === catItem.categoryId,
        )
        .reduce((sum, t) => sum + Number(t.total), 0);

      if (totalSpent > catItem.budget) {
        return `<div>⚠️ Danh mục "${categoryName}" đã vượt giới hạn: ${formatCurrency(totalSpent)} / ${formatCurrency(catItem.budget)}</div>`;
      }
      return null;
    })
    .filter((item) => item !== null);

  // Cập nhật trạng thái ẩn hiện dựa trên việc có lỗi hay không
  if (errorMessages.length > 0) {
    errTransaction.style.display = "block";
    errTransaction.innerHTML = errorMessages.join("");
  } else {
    errTransaction.style.display = "none";
    errTransaction.innerHTML = "";
  }
}

// Gọi hàm ngay khi vừa tải trang để nhét dữ liệu lần đầu
renderRemainingAmount();
renderCategory();
err();

// select-option
const renderTransactionCategories = () => {
  const selectedMonth = dateEl.value;
  const monthlyList = getData("monthlyCategories");
  const categoriesList = getData("categories");
  const optionTransaction = document.getElementById("option-transaction");

  if (!optionTransaction) return;

  const currentMonthData = monthlyList.find(
    (m) => m.userId === currentUserId && m.month === selectedMonth,
  );

  if (currentMonthData && currentMonthData.categories) {
    const optionsHTML = currentMonthData.categories
      .filter((catItem) => {
        // Chỉ lấy những danh mục chưa bị xóa mềm
        return categoriesList.some(
          (c) => c.id === catItem.categoryId && c.status,
        );
      })
      .map((catItem) => {
        const foundCategory = categoriesList.find(
          (c) => c.id === catItem.categoryId,
        );
        return `<option value="${catItem.categoryId}">${foundCategory ? foundCategory.name : "Danh mục Ẩn"}</option>`;
      })
      .join("");

    optionTransaction.innerHTML =
      optionsHTML || '<option value="">Chưa có danh mục</option>';
  } else {
    optionTransaction.innerHTML = '<option value="">Chưa có danh mục</option>';
  }
};

renderTransactionCategories();

const reRenderCategory = renderCategory;
renderCategory = () => {
  reRenderCategory();
  renderTransactionCategories();
  err(); // Luôn render lỗi khi danh mục hoặc giao dịch thay đổi
};
renderCategory();

const formTransaction = document.getElementById("form-transaction");
const transactionPrice = document.getElementById("transaction-price");
const transactionNote = document.getElementById("transaction-note");
const optionTransaction = document.getElementById("option-transaction");

if (transactionPrice) {
  transactionPrice.addEventListener("input", formatInputCurrency);
}

if (formTransaction) {
  formTransaction.addEventListener("submit", (event) => {
    event.preventDefault();
    const price = Number(transactionPrice.value.replace(/\D/g, ""));
    const note = transactionNote.value.trim();
    const categoryId = Number(optionTransaction.value);
    const selectedMonth = dateEl.value;

    if (!price || !note || !categoryId) {
      createToast(
        "warning",
        "Vui lòng nhập đầy đủ thông tin và chọn danh mục!",
      );
      return;
    }

    const transactionsList = getData("transactions");
    const newTransaction = {
      id:
        transactionsList.length > 0
          ? transactionsList[transactionsList.length - 1].id + 1
          : 1,
      userId: currentUserId,
      createDate: selectedMonth,
      total: price,
      description: note,
      categoryId: categoryId,
    };

    transactionsList.push(newTransaction);
    saveData("transactions", transactionsList);

    createToast("success", "Thêm giao dịch thành công!");

    transactionPrice.value = "";
    transactionNote.value = "";

    currentPage = 1; // Reset trang khi thêm giao dịch
    renderRemainingAmount();
    renderTransaction();
    renderCategory();
    renderStatistical();
  });
}
const listTransactionEl = document.querySelector(".list-transaction");
const paginationEl = document.querySelector(".pagination");
//render giao dich va phân trang
let currentPage = 1;
const itemsPerPage = 3;
const renderTransaction = (data = "") => {
  if (!listTransactionEl || !paginationEl) return;

  const categoriesList = getData("categories");
  const transactionsList = getData("transactions");
  const selectedMonth = dateEl.value;

  // 1. Lọc dữ liệu ban đầu
  let filteredTransactions = data
    ? data
    : transactionsList.filter(
        (t) => t.userId === currentUserId && t.createDate === selectedMonth,
      );

  // 2. Tính toán phân trang
  const totalPage = Math.ceil(filteredTransactions.length / itemsPerPage);
  if (currentPage > totalPage && totalPage > 0) currentPage = totalPage;
  if (totalPage === 0) currentPage = 1;

  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;

  // 3. Cắt dữ liệu cho trang hiện tại
  const pagedTransactions = filteredTransactions.slice(start, end);

  // 4. Hiển thị danh sách giao dịch
  if (pagedTransactions.length > 0) {
    listTransactionEl.innerHTML = pagedTransactions
      .map((t) => {
        const category = categoriesList.find((c) => c.id === t.categoryId);
        const catName = category ? category.name : "Danh mục ẩn";
        return `
          <div class="item-transaction">
              <p><b>${catName}</b> - ${t.description}: <span style="color: #dc2626;">-${formatCurrency(t.total)}</span></p>
              <div class="btn">
                  <button class="delete-transaction" data-id="${t.id}">Xóa</button>
              </div>
          </div>`;
      })
      .join("");
  } else {
    listTransactionEl.innerHTML = `<p style="text-align:center; padding:20px; color:gray;">Chưa có giao dịch nào trong tháng này.</p>`;
  }

  // 5. Hiển thị nút phân trang
  let paginationHTML = "";
  if (totalPage > 1) {
    paginationHTML += `<button class="prev-page" ${currentPage === 1 ? "disabled" : ""}>Trước</button>`;
    for (let i = 1; i <= totalPage; i++) {
      paginationHTML += `<span class="page-numbers ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</span>`;
    }
    paginationHTML += `<button class="next-page" ${currentPage === totalPage ? "disabled" : ""}>Sau</button>`;
  }
  paginationEl.innerHTML = paginationHTML;
};
renderTransaction();

// Xử lý sự kiện phân trang
paginationEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("page-numbers")) {
    currentPage = Number(e.target.dataset.page);
    console.log(currentPage);
    renderTransaction();
  } else if (e.target.classList.contains("prev-page")) {
    if (currentPage > 1) {
      currentPage--;
      renderTransaction();
    }
  } else if (e.target.classList.contains("next-page")) {
    currentPage++;
    console.log(currentPage);

    renderTransaction();

    // const selectedMonth = dateEl.value;
    // const transactionsList = getData("transactions").filter(
    //   (t) => t.userId === currentUserId && t.createDate === selectedMonth,
    // );
    // const totalPage = Math.ceil(transactionsList.length / itemsPerPage);

    // if (currentPage < totalPage) {
    //   currentPage++;
    //   renderTransaction();
    // }
  }
});

// xóa giao dịch

listTransactionEl.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-transaction")) {
    const id = Number(event.target.dataset.id);
    const transactionList = getData("transactions");

    // 2. Hiển thị Confirm
    confirm.style.display = "flex";
    confirm.innerHTML = `
      <div class="confirm-content">
          <h3>Bạn chắc chắn muốn xóa chứ?</h3>
          <div class="confirm-btn">
              <button id="cancel">Hủy</button>
              <button id="confirm-logout">Xác nhận</button>
          </div>
      </div>`;

    // 3. Xử lý Hủy
    document.querySelector("#cancel").onclick = () => {
      confirm.style.display = "none";
      confirm.innerHTML = "";
    };

    // 4. Xử lý Xác nhận xóa
    document.querySelector("#confirm-logout").onclick = () => {
      const newList = transactionList.filter((t) => t.id !== id);

      saveData("transactions", newList);
      renderTransaction();
      renderCategory();
      renderRemainingAmount();
      renderStatistical();

      confirm.style.display = "none";
      confirm.innerHTML = "";
      createToast("success", "Đã xóa giao dịch thành công!");
    };
  }
});

//Tìm kiếm giao dịch
const searchHistory = document.getElementById("search-history");
const formSearchTransaction = document.querySelector(".form-search-history");

formSearchTransaction.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedMonth = dateEl.value;
  const searchValue = searchHistory.value.trim().toLowerCase();
  const transactionList = getData("transactions");
  const categoriesList = getData("categories");

  const filteredHistory = transactionList.filter((t) => {
    const isUser = t.userId === currentUserId;
    const isMonth = t.createDate === selectedMonth;

    const foundCategory = categoriesList.find((c) => c.id === t.categoryId);
    const categoryName = foundCategory ? foundCategory.name : "Danh mục ẩn";

    const isSearchMatch =
      t.description.toLowerCase().includes(searchValue) ||
      categoryName.toLowerCase().includes(searchValue);

    return isUser && isMonth && isSearchMatch;
  });

  currentPage = 1;
  formSearchTransaction.reset();
  renderTransaction(filteredHistory);
});

const sortHistory = document.getElementById("sort-history");
sortHistory.addEventListener("change", (event) => {
  const transaction = getData("transactions");
  const sortValue = event.target.value;
  console.log(sortValue);

  if (sortValue === "increase") {
    transaction.sort((a, b) => a.total - b.total);
  } else if (sortValue === "reduce") {
    transaction.sort((a, b) => b.total - a.total);
  }
  currentPage = 1;
  renderTransaction(transaction);
});

const statistical = document.querySelector("#tbody-content");

const renderStatistical = () => {
  const transactions = getData("transactions");
  const monthlyCategories = getData("monthlyCategories");
  const categories = getData("categories");

  let listTransaction = transactions.filter((t) => t.userId === currentUserId);
  const filterTransaction = [
    ...new Set(listTransaction.map((t) => t.createDate)),
  ];

  const statisticalData = filterTransaction.map((month) => {
    const total = listTransaction
      .filter((t) => t.createDate === month)
      .reduce((acc, t) => acc + t.total, 0);

    const totalBudget = monthlyCategories.find((m) => m.month === month);
    console.log(totalBudget);

    return {
      month,
      total,
      totalBudget,
    };
  });
  statistical.innerHTML = statisticalData
    .map((item) => {
      return `
      <tr>
        <td>${item.month}</td>
        <td>${item.total}</td>
        <td>${item.totalBudget.totalBudget}</td>
        <td>${item.total < item.totalBudget.totalBudget ? "✅ Đạt" : "Vượt"}</td>
      </tr>
    `;
    })
    .join("");
};
renderStatistical();
