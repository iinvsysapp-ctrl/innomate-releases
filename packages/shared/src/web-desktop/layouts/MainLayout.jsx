/**
 * MainLayout Component
 * Layout wrapper for authenticated pages with Sidebar and Header
 */

import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';


const MainLayout = () => {
	return (
		<div className="">
			<Sidebar />
			<div className="">
				<Header />
				<div className="">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default MainLayout;
