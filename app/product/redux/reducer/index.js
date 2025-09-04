import ProductDetailDataReducer from "./DetailDataReducer"
import StaffReducer from "./StaffReducer"
import SpecListReducer from "./SpecListReducer"
import CouPonListReducer from "./CouPonListReducer"
import ChangeSkuMapReducer from "./ChangeSkuMapReducer"
import LogisticsReducer from "./LogisticsReducer"
import LogisticsReducerTemple from "./LogisticsReducerTemple"
import CouponCountReducer from "./CouponCountReducer"
import UseBalanceReducer from "./UseBalanceReducer"
export default Object.assign({},
    {
        ProductDetailDataReducer:ProductDetailDataReducer,
        StaffReducer:StaffReducer,
        SpecListReducer:SpecListReducer,
        CouPonListReducer:CouPonListReducer,
        ChangeSkuMapReducer:ChangeSkuMapReducer,
        LogisticsReducer:LogisticsReducer,
        LogisticsReducerTemple:LogisticsReducerTemple,
        CouponCountReducer:CouponCountReducer,
        UseBalanceReducer:UseBalanceReducer,
    }
)