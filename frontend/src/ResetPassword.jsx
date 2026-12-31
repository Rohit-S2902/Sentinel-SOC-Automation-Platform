
import { useState } from "react";
import { resetPassword } from "./services/api";
import "./Auth.css";

function ResetPassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const token = new URLSearchParams(window.location.search)
        .get("token");

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");

        if (!token) {
            setError("Password reset token is missing.");
            return;
        }

        if (password.length < 8 || password.length > 72) {
            setError("Password must contain between 8 and 72 characters.");
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setError("Password exceeds the maximum supported length.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await resetPassword(token, password);

            setMessage(
                typeof response === "string"
                    ? response
                    : response?.message || "Password reset successful."
            );

            setPassword("");
            setConfirmPassword("");

        } catch (err) {
            setError(
                err.message || "Unable to reset password. The link may have expired."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <div className="auth-brand">
                    <h1>Sentinel SOC</h1>
                    <p>SECURITY OPERATIONS CENTER</p>
                </div>

                <h2>Reset your password</h2>

                <p>
                    Enter your new password below.
                </p>

                {!message && (
                    <form onSubmit={handleSubmit}>

                        <div className="form-field">
                            <label>New password</label>

                            <input
                                type="password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                placeholder="Enter new password"
                                minLength={8}
                                maxLength={72}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Confirm new password</label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                placeholder="Confirm new password"
                                minLength={8}
                                maxLength={72}
                                required
                            />
                        </div>

                        {error && (
                            <p className="form-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading || !token}
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>

                    </form>
                )}

                {message && (
                    <div className="form-success">
                        {message}
                    </div>
                )}

                {error && message && (
                    <p className="form-error">{error}</p>
                )}

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                        window.history.replaceState({}, "", "/");
                        window.location.reload();
                    }}
                >
                    Back to Login
                </button>

            </div>
        </div>
    );
}

export default ResetPassword;
