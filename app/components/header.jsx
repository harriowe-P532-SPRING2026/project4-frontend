import { Link } from 'react-router'


export default function Header() {


    return (
        <div className="h-10 bg-blue-100 flex justify-between items-center">
            <div className="flex">
                <Link to={"/"} className='p-1'>
                    Dashboard
                </Link><Link to={"/plans"} className='p-1'>
                    Plans
                </Link>
                <Link to={"/protocols"} className='p-1'>
                    Protocols
                </Link>
                <Link to={"/audit-log"} className='p-1'>
                    Audit Log
                </Link>
                <Link to={"/ledger"} className='p-1'>
                    Ledger View
                </Link>
                <Link to={"/reports"} className='p-1'>
                    Report Page
                </Link>
                <Link to={"/resources"} className='p-1'>
                    Resource Types
                </Link>
            </div>
            <div className="flex items-center pr-1">
                Default User
            </div>
        </div>
    )
}
