import { useNavigate } from "react-router-dom";

/**
 * useGoBack — reusable hook that returns a goBack function.
 * Call goBack() anywhere to navigate to the previous screen.
 *
 * Usage:
 *   const goBack = useGoBack();
 *   <button onClick={goBack}>Back</button>
 */
export const useGoBack = () => {
	const navigate = useNavigate();
	return () => navigate(-1);
};
