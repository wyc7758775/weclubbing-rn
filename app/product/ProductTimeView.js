/**
 *
 */
import React, {PureComponent} from 'react';
import {View} from "react-native";
import Display from "../core/Display";
import PropTypes from 'prop-types';
import styles from "../core/styles";
import TextView from "../component/TextView";
import MerchantProductTimer from "../MerchantProductTimer";
import util from "../core/util";
import {connect} from "react-redux";
import productUtil from "./ProductUtil";

/**
 * 商品详情的结束定时
 */
class ProductTimeView extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            discountIsEnd:false,
            isEndTimeAfterYear:false,
        }
    }

    componentDidMount(){
        this.setEndTimeAfterYear();


    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    setEndTimeAfterYear = () => {
        let time1 = new Date().getTime()/1000;
        let time2 = time1;
        if(this.props.data){
            time2 = Math.round(this.props.data.endTime/1000);
        }
        var month = util.MonthTimeChange(time1, time2);
        var int_month = parseInt(month);
        var isEndTimeAfterYear = false;
        if (int_month > 12 || int_month === 12) {
            isEndTimeAfterYear = true;
        }
        if (isEndTimeAfterYear != this.state.isEndTimeAfterYear) {
            this.setState({isEndTimeAfterYear:isEndTimeAfterYear});
        }
    }

    setEndTime =(isEndTime)=>{
        this.setState({discountIsEnd:isEndTime});
    }

    render() {
        let { data , changeSkuMapReducer } = this.props;
        if (!data || !changeSkuMapReducer) {
            return null;
        }
        //已经选完规格
        let minPrice = '';
        let maxPrice = '';
        let referencePrice = 0;
        let skuDataMap = productUtil.skuDataMap(data);
        let mapData =  changeSkuMapReducer[data.productCode];
        if (mapData && mapData.selectPropertiesStr && skuDataMap[mapData.selectPropertiesStr]) {
            var skuItemData = skuDataMap[mapData.selectPropertiesStr];
            minPrice = skuItemData.price;
            maxPrice = skuItemData.price;
            referencePrice = skuItemData.referencePrice ? util.fen2yuan(skuItemData.referencePrice, true):0;
        }

        let stringPrice = '--';
        if(minPrice){
            stringPrice = util.fen2yuan(minPrice, true);
        }
        let endTime = (new Date()).getTime();
        if(data.endTime){
            endTime = data.endTime;
        }
        var discountIsEnd = data ? Math.round(data.endTime / 1000) - Math.round((new Date()).getTime() / 1000) < 0 : true;

        return (
            <View style={[styles.center,  {width:'100%', backgroundColor:'#fff', paddingHorizontal:Display.w1(12), paddingTop:Display.w1(12)}]}>
                <View style={[styles.line, styles.middle]}>
                    <View style={[styles.line, styles.middle,{maxWidth:Display.w1(200)}]}>
                        <TextView style={{fontSize:18, color:'#FF6300', fontWeight:'600'}}>¥{stringPrice}</TextView>
                        {
                            minPrice && maxPrice && minPrice !== maxPrice ?
                                <TextView style={{fontSize:14, color:'#FF6F00',marginBottom:2}}>起</TextView>
                                :null
                        }
                        {
                            referencePrice && parseFloat(stringPrice) < parseFloat(referencePrice) ?
                                <TextView style={{fontSize: 12, color: '#a0a0a0', marginLeft:Display.w1(10), textDecorationLine:'line-through'}}>¥{referencePrice}</TextView>
                                :null
                        }
                    </View>
                    <View style={styles.flex}/>
                    {
                        discountIsEnd ?
                            <TextView style={{fontSize:12, color:'#FF6F00'}}>活动已结束</TextView>
                            :
                            <View>
                                {
                                    this.state.isEndTimeAfterYear ?
                                        <TextView style={{fontSize:13, color:'#858C96'}}>长期有效</TextView>
                                        :
                                        <View style={[styles.bottom]}>
                                            <TextView style={{fontSize:13, color:global_mainColor.textBlack}}>距结束仅剩</TextView>
                                            <MerchantProductTimer endTime={endTime} callback={this.setEndTime}></MerchantProductTimer>
                                        </View>
                                }
                            </View>
                    }
                </View>
            </View>
        );
    }
}
const mapStateToProps = (state) => {
    const { ChangeSkuMapReducer } = state
    return {
        changeSkuMapReducer:ChangeSkuMapReducer,
    }

}
export default connect(mapStateToProps)(ProductTimeView);
