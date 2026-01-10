import { Navigate } from "react-router-dom";

function PrivateRouters({children}){
    const token=localStorage.getItem('accessToken')
    return token ? children : Navigate('/')
}
export default PrivateRouters;