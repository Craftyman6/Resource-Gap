import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router';

function LogOut() {
  const navigate = useNavigate();

  async function logOut() {
    try {
      const result = await signOut(auth);
      toast.success("Logged out successfully");
      navigate('/');
    } catch (error) {
      console.log(error);
      toast.error(error.message);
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