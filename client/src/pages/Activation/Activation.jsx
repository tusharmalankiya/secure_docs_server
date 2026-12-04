import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect } from "react";
import "./activation.css";
import { getAccountStatusAPI } from "../../utils/APIs";
import axios from "axios";

const Activation = () => {
    const { access, role, storeAccess } = useAuth();
    // const [loading, setIsloadding] = useState(true);
    // console.log(access);
    const navigate = useNavigate();

    useEffect(() => {
        if (role === 'admin') {
            navigate("/dashboard/", { replace: true })
            return;
        }

        const getUser = async () => {
            try {
                const token = localStorage.getItem('token');

                const user = await axios.get(getAccountStatusAPI, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                storeAccess(user.data.access);
                if (user.data.access) {
                    localStorage.setItem('token', user.data.token);
                    navigate("/dashboard/", { replace: true })
                }
            } catch (err) {
                console.log("Error fetching account status:", err);
            }
        }

        getUser();
        // setIsloadding(false);
    }, [access, navigate])

    if (access) return null;
    // if(loading) return 'loading';

    return (<>
        <h2 className="pending-msg">Your account is awaiting admin approval.</h2>
        <h2 className="pending-msg">For security reasons, your account will be activated within 24 hours once the approval process is complete.</h2>
    </>
    )
}

export default Activation;