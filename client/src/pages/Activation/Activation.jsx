import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import "./activation.css";

const Activation = () =>{
    const { access } = useAuth();
    const [loading, setIsloadding] = useState(true);
    console.log(access);
    const navigate = useNavigate();

    useEffect(()=>{
        if (access){
            navigate("/dashboard/", {replace:true})
        }
        setIsloadding(false);
    },[])

    if(loading) return 'loading';

    return(<>
        <h2 className="pending-msg">Your account is awaiting admin approval.</h2>
        <h2 className="pending-msg">For security reasons, your account will be activated within 24 hours once the approval process is complete.</h2>
    </>
    )
}

export default Activation;