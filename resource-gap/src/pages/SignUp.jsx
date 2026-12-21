import { useState } from 'react';
import { auth } from '../../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';

function SignUp() {

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const passwordsDoNotMatch =
		confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(event) {
		event.preventDefault();

    if (passwordsDoNotMatch) {
			return;
		}

		try {
			const result = await createUserWithEmailAndPassword(auth, email, password);
			console.log(`Registered ${email} successfully`, result);
		} catch (error) {
			console.log(error);
		}
  }
  return (
    <>
      <h1>Sign Up</h1>
      <p>Provides a form for filling a new username and password (second password prompt to confirm), and creates a new user account.</p>
			<form id="signup-form" onSubmit={handleSubmit}>
				<label htmlFor="email-input">Email</label>
				<input
					id="email-input"
					name="email"
					onChange={(event) => setEmail(event.target.value)}
					type="email"
					value={email}
					required
				/>

				<label htmlFor="password-input">Password</label>
				<input
					id="password-input"
					name="password"
					onChange={(event) => setPassword(event.target.value)}
					type="password"
					value={password}
					required
				/>

				<label htmlFor="confirm-password-input">Password</label>
				<input
					id="confirm-password-input"
					name="confirmPassword"
					onChange={(event) => setConfirmPassword(event.target.value)}
					type="password"
					value={confirmPassword}
					required
				/>

				<button id="signup-button" type="submit">Sign up</button>
			</form>
    </>
  );
}

export default SignUp;