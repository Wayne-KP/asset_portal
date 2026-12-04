let lastFocusedInput = null;

function resetPasswordField() {
    const pwd = document.getElementById("password");
    const icon = document.getElementById("eyeIcon");

    pwd.type = "password";
    icon.setAttribute("name", "eye-off-outline");
}

$(document).ready(function () {
    localStorage.removeItem("userData");
    sessionStorage.clear();

    $("#email").on("focus", () => { lastFocusedInput = "email"; });
    $("#password").on("focus", () => { lastFocusedInput = "password"; });

    $("#password").on("input", function () {
        if ($(this).val().length > 0) {
            $("#passwordEyeToggle").show();
        } else {
            $("#passwordEyeToggle").hide();
            resetPasswordField();
        }
    });
});

function handleLogin(e){
    e.preventDefault();
    showLoading();

    setTimeout(function(){
        document.getElementById("loginFormElement").submit();
    },1000);
}

function togglePassword() {
    const pwd = document.getElementById("password");
    const icon = document.getElementById("eyeIcon");

    if (!pwd.value) {
        $("#passwordEyeToggle").hide();
        return;
    }

    if (pwd.type === "password") {
        pwd.type = "text";
        icon.setAttribute("name", "eye-outline");
    } else {
        resetPasswordField();
    }
}

function clearForm() {
    if (lastFocusedInput === "password") {
        $("#password").val("");
        $("#passwordEyeToggle").hide();
        resetPasswordField();
        return;
    }
    $("#email").val("");
}