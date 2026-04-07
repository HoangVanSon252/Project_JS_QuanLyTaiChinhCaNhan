const form = document.getElementById("form");
const username = document.getElementById("username");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

// regex
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;

//toast message
const errMessage = {
  success: {
    icon: "fa-solid fa-circle-check",
    title: "Thành công",
    text: {
      success: "Đăng ký thành công! Đang chuyển hướng...",
    },
  },
  error: {
    icon: "fa-solid fa-circle-xmark",
    title: "Lỗi",
    text: {
      invalidUserName: "Email không hợp lệ",
      invalidPassword: "Mật khẩu phải trên 6 ký tự và có ít nhất 1 chữ cái, 1 số và 1 ký tự đặc biệt",
      invalidConfirmPass: "Mật khẩu xác nhận không trùng khớp",
    },
  },
  warning: {
    icon: "fa-solid fa-triangle-exclamation",
    title: "Cảnh báo",
    text: {
      emptyUserName: "Tên đăng nhập không được để trống",
      emptyPassword: "Mật khẩu không được để trống",
      emptyConfirmPass: "Mật khẩu xác nhận không được để trống",
    },
  },
};

//create toast
function createToast(type, message) {
  const toastContainer = document.getElementById("toast-container");
  if (!toastContainer) return;
  toastContainer.innerHTML = "";
  const toast = document.createElement("div");
  toast.className = `toast-message ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="${errMessage[type].icon}"></i>
    </div>
    <div class="toast-content">
      <div class="toast-title">${errMessage[type].title}</div>
      <div class="toast-text">${errMessage[type].text[message]}</div>
    </div>
    <div class="toast-close" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </div>
    <div class="toast-progress"></div>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.remove();
    }
  }, 3000);
}

//handle submit
form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (username.value.trim() === "") {
    createToast("warning", "emptyUserName");
    return;
  } else if (!emailRegex.test(username.value)) {
    createToast("error", "invalidUserName");
    return;
  }

  if (password.value === "") {
    createToast("warning", "emptyPassword");
    return;
  } else if (!passwordRegex.test(password.value)) {
    console.log(1);

    createToast("error", "invalidPassword");
    return;
  }

  if (confirmPassword.value === "") {
    createToast("warning", "emptyConfirmPass");
    return;
  }
  if (password.value !== confirmPassword.value) {
    createToast("error", "invalidConfirmPass");
    return;
  }

  //nếu mà key users chưa có thì khởi tạo thì nó sẽ trả cho usersList là 1 mảng rỗng
  let usersList = JSON.parse(localStorage.getItem("users")) || [];

  const newUser = {
    id: usersList.length > 0 ? usersList[usersList.length - 1].id + 1 : 1,
    fullName: username.value.split("@")[0],
    email: username.value,
    password: password.value,
    phone: "",
    gender: true,
    status: true,
  };

  usersList.push(newUser);

  createToast("success", "success");

  localStorage.setItem("users", JSON.stringify(usersList));
  setTimeout(() => {
    window.location.href = "./login.html";
  }, 3000);
});

// --- Hiệu ứng mượt lúc chuyển trang ---
document.querySelectorAll('.footer-form a').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const target = this.href;
    const container = document.querySelector('.container');
    
    // Thêm animation zoomOut
    container.style.animation = 'zoomOut 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.15) forwards';
    
    // Đợi animation hoàn thành rồi mới chuyển trang
    setTimeout(() => {
        window.location.href = target;
    }, 380);
  });
});
