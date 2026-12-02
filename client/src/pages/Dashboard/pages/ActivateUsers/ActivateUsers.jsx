import { useEffect, useState } from "react";
import { activateAccountAPI, deleteAccountAPI, getInactiveAccountsAPI } from "../../../../utils/APIs";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";

const ActivateUsers = () => {
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);
    const [activatingIds, setActivatingIds] = useState([]);
    const [deletingIds, setDeletingIds] = useState([]);
    
    const token = localStorage.getItem('token');
    const navigate = useNavigate();
    const {role} = useAuth();
    const location = useLocation();

    useEffect(() => {    
        if (token) {
          // navigate("/dashboard/");
          if(role !== 'admin'){
            navigate("/dashboard/", {replace: true});
          }
        } else {
          navigate("/dashboard/login", {
            state: { from: location },
            replace: true,
          });
        }
    
      }, [navigate, location]);


    const getInactiveAccounts = async () => {
        setLoading(true);
        try {
            const response = await axios.get(getInactiveAccountsAPI, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data;
        } catch (error) {
            console.error("Error fetching albums:", error);
            // setError("Failed to fetch albums. Please try again later.");
            return [];
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchAccounts = async () => {
            const inactiveAccounts = await getInactiveAccounts();
            console.log(inactiveAccounts);

            if (inactiveAccounts && inactiveAccounts.length > 0) {
                setUsers(inactiveAccounts);
            } else {
                // setError("No accounts found.");
            }
        };
        fetchAccounts();
    }, [])

    const activateUser = async (username) =>{
        if (activatingIds.includes(username)) return;

        setActivatingIds((prev)=>[...prev, username]);

        try{
            // const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
            // await delay(2000);
            const res = await axios.post(activateAccountAPI,
                  {
                    username
                },
                {
                    headers:{
                        Authorization: `Bearer ${token}`,
                    }
                
            })

            if(res.status === 200){
                setUsers((users)=> users.filter(
                    (user) => {
                        return user.username !== username;
                    }
                ))
            }else{
                console.log(res.data.message);
            }

        }catch(err){
            console.log(`failed to activate ${username}:`, err);
        }finally{
            setActivatingIds((prev)=>prev.filter(id =>{
                return id !== username;
            }));
        }
    };

    const deleteUser = async (username) =>{
        if(deletingIds.includes(username)) return;

        setDeletingIds(prev=>[...prev, username]);
        try{

            // const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
            // await delay(2000);
            const res = await axios.post(deleteAccountAPI,
                  {
                    username
                },
                {
                    headers:{
                        Authorization: `Bearer ${token}`,
                    }
                
            })

            if(res.status === 200){
                setUsers((users)=> users.filter(
                    (user) => {
                        return user.username !== username;
                    }
                ))
            }

            // setUsers((users)=> users.filter(
            //     (user) => {
            //         return user.username !== username;
            //     }
            // ))

        }catch(err){
            console.log(`failed to remove ${username}:`, err);
        }finally{
            setDeletingIds(prev=>prev.filter((id)=>{
                return id !== username;
            }))
        }
    }

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (<div>
        {users && users.map((user, index)=>{
            const isActivating = activatingIds.includes(user.username);
            const isDeleting = deletingIds.includes(user.username);
            return (
                <div  key={index}>
                    <span>{user.username}</span>
                    <button onClick={()=>{activateUser(user.username)}} disabled={isActivating || isDeleting}>
                        {isActivating ? 'activating...': 'activate'}
                    </button>
                    <button onClick={()=> deleteUser(user.username)} disabled={isActivating || isDeleting}>
                        {isDeleting ? 'deleting...' : 'delete'}
                    </button>
                </div>
            )
        })}

        {users.length === 0 && <p>No User found</p>}

    </div>)
}

export default ActivateUsers;