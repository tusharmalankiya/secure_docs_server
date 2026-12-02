import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";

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

    return(
        <h1>Your account activation is pending.</h1>
    )
}

export default Activation;