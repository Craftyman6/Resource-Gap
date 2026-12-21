import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { auth } from '../../lib/firebase';

function LogIn() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log(`Logged into ${email} successfully`, result);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <>
      <h1>Log in</h1>
      <p>Log into an existing account. Provides the option to move to the sign in page.</p>
      <form id="login-form" onSubmit={handleSubmit}>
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

				<button id="login-button" type="submit">Log in</button>
			</form>
      <p>Don't have an account?</p>
      <button onClick={() => navigate('/signup')}>Sign up</button>
    </>
  );
}

export default LogIn;