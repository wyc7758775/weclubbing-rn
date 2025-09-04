import MerchantInfoReducer from "./MerchantInfoReducer"
import SwitchModeReducer from "./SwitchModeReducer"
import UserInfoReducer from "./UserInfoReducer"
import SettlementSumReducer from "./SettlementSumReducer"
import CartCountReducer from "./CartCountReducer"

export default Object.assign({},
    {
        MerchantInfoReducer:MerchantInfoReducer,
        SwitchModeReducer:SwitchModeReducer,
        UserInfoReducer:UserInfoReducer,
        SettlementSumReducer:SettlementSumReducer,
        CartCountReducer:CartCountReducer,
    }
)