import { useNavigate } from 'react-router';

function LogIn() {
    const navigate = useNavigate();

    return (
        <>
            <h1>Log in</h1>
            <p>Log into an existing account. Provides the option to move to the sign in page.</p>
            <button onClick={() => navigate('/signup')}>Sign up</button>
        </>
    );
}

export default LogIn;