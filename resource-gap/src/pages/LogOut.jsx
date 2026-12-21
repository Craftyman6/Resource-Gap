import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';

function LogOut() {
  async function logOut() {
    try {
      const result = await signOut(auth);
      console.log(`Logged out successfully`, result);
    } catch (error) {
      console.log(error);
    }
  }
  return (
    <>
      <h1>Log out</h1>
      <p>Prompts an "are you sure?" message, and logs the user out if they accept.</p>
      <button onClick={logOut}>Log out</button>
    </>
  );
}

export default LogOut;