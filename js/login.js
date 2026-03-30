// --- 1. Mock Data ---
const data = {
  users: [
    {
      id: 1,
      fullName: "Nguyễn Văn A",
      email: "nguyenvana@gmail.com",
      password: "123456",
      phone: "0987654321",
      gender: true,
      status: true,
    },
    {
      id: 2,
      fullName: "Phạm Thị B",
      email: "phamthib@gmail.com",
      password: "123456",
      phone: "0987654321",
      gender: false,
      status: false,
    },
  ],
};

// --- 2. Toast ---
const toastContainer = document.getElementById("toast-container");

const toastDetails = {
  success: {
    icon: "fa-solid fa-circle-check",
    title: "Thành công",
    text: "Đăng nhập thành công! Đang chuyển hướng...",
  },
  error: {
    icon: "fa-solid fa-circle-xmark",
    title: "Lỗi",
    text: "Email hoặc mật khẩu không đúng. Vui lòng thử lại.",
  },
  warning: {
    icon: "fa-solid fa-triangle-exclamation",
    title: "Cảnh báo",
    text: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.",
  },
  errStatus: {
    icon: "fa-solid fa-triangle-exclamation",
    title: "Cảnh báo",
    text: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.",
  },
};

// --- 3. Hàm hiển thị Toast ---
function createToast(type) {
  toastContainer.innerHTML = "";

  const toast = document.createElement("div");
  toast.classList.add("toast-message");

  const detail = toastDetails[type];
  console.log(detail);

  const text = detail.text;
  const color =
    type === "success" ? "#10B981" : type === "error" ? "#EF4444" : "#F59E0B";

  toast.innerHTML = `
    <div class="toast-message-content">
      <i class="${detail.icon} toast-message-icon" style="color: ${color};"></i>
      <div class="toast-message-text">
        <div class="toast-message-title">${detail.title}</div>
        <div class="toast-message-text">${text}</div>
      </div>
    </div>
    <div class="toast-message-close" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </div>
    <div class="toast-message-progress" style="background-color: ${color}"></div>
  `;

  toastContainer.appendChild(toast);

  // Tự động đóng toast
  setTimeout(() => {
    if (toastContainer.contains(toast)) {
      toast.remove();
    }
  }, 3000);
}

// --- 4. Logic xử lý Đăng nhập ---
const btnLogin = document.getElementById("btnLogin");

btnLogin.addEventListener("click", (e) => {
  e.preventDefault();

  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;
  const form = document.getElementById("form");

  // Kiểm tra nếu bỏ trống trường nhập
  if (!user || !pass) {
    createToast("warning");
    return;
  }

  // Tìm tài khoản xem có khớp email và pass không
  const foundUser = data.users.find(
    (u) => u.email === user && u.password === pass,
  );

  if (foundUser) {
    // Kiểm tra trạng thái tài khoản
    if (foundUser.status === false) {
      createToast("errStatus");
      return;
    }

    // Đăng nhập đúng và không bị khóa -> Lưu vào LocalStorage
    const userData = {
      fullName: foundUser.fullName,
      status: foundUser.status,
    };
    localStorage.setItem("currentUser", JSON.stringify(userData));
    //gọi toast
    createToast("success");
    //chuyển đến trang admin sau khi tất cả đều ok
    setTimeout(() => {
      window.location.href = "../index.html";
    }, 1500);
  } else {
    createToast("error");
    form.reset();
  }
});
//
