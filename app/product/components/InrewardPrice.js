/**
 *
 */
import React, {PureComponent} from 'react';
import {StyleSheet, View} from "react-native";
import Display from "../../core/Display";
import PropTypes from 'prop-types';
import util from "../../core/util";
import {connect} from "react-redux";
import api from "../../core/api";
import TextView from "../../component/TextView";

/**
 * 商品详情的名片商城提成组件
 */
class InrewardPrice extends PureComponent<{}> {
    constructor(props) {
        super(props);
    }
    componentDidMount(){
    }
    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    render() {
        let { data, changeSkuMapReducer, isStaffArray } = this.props;
        if (!data || !changeSkuMapReducer || !isStaffArray || !data.merchant || (data.merchant.merchantType && data.merchant.merchantType == '365')) {
            return null;
        }

        let isStaff = -1;
        let merchantCode = data.merchant ? data.merchant.code:'';
        if(isStaffArray && merchantCode && api.d.user && api.d.user.id){
            isStaff = isStaffArray[merchantCode+""+api.d.user.id];
        }
        //如果都不是就不显示
        if(isStaff == -1 || data.typeCode != 'inreward'){
            return null;
        }
        let mapData =  changeSkuMapReducer[data.productCode];
        if(!mapData){
            return null;
        }
        let {minBonus, maxBonus ,minManagerBonus, maxManagerBonus} = mapData

        let strInrewardBonus = 0;
        let strInrewardManagerBonus = 0;
        let origolBonus = minBonus ? util.fen2yuan(minBonus, true):0;
        let origolManagerBonus = minManagerBonus ? util.fen2yuan(minManagerBonus, true):0;

        strInrewardBonus = util.fen2yuan(minBonus, true);
        if (minBonus < maxBonus) {
            strInrewardBonus += '-' + util.fen2yuan(maxBonus, true);
            origolBonus += '-' + util.fen2yuan(maxBonus, true);
        }
        strInrewardManagerBonus = util.fen2yuan(minManagerBonus, true);
        if (minManagerBonus < maxManagerBonus) {
            strInrewardManagerBonus += '-' + util.fen2yuan(maxManagerBonus, true);
            origolManagerBonus += '-' + util.fen2yuan(maxManagerBonus, true);
        }
        //判断是否是事业合伙人，是否有上级
        if (isStaff == 1) {
            if (minBonus && minManagerBonus) {
                strInrewardBonus = origolBonus + " + ¥ " + origolManagerBonus;
            }
        }
        if (isStaff == 2) {
            strInrewardBonus = origolBonus;
        }
        return (
            <View style={{marginTop:Display.w1(8)}}>
                {
                    isStaff == 0 ?
                        <View style={[styles.bounceView]}
                        >
                            <TextView style={[styles.titleFont]}>名片商城</TextView>
                            <View style={[styles.lineView]}>
                                <View style={[styles.boxBounceView]}
                                >
                                    <TextView style={[styles.fontNomal]}>共享合伙人提成</TextView>
                                    <TextView style={[styles.fontPrice]}>{"¥ "+strInrewardBonus}</TextView>
                                </View>
                            </View>

                        </View>
                        :
                        <View style={styles.manageView}
                        >
                            <TextView style={[styles.titleFont]}>名片商城</TextView>
                            <View style={[styles.lineView]}>
                                <View style={[styles.boxView]}
                                >
                                    <TextView style={[styles.fontNomal]}>事业合伙人提成</TextView>
                                    <TextView style={[styles.fontPrice]}>{"¥ "+origolManagerBonus}</TextView>
                                </View>
                                <View style={{width:Display.w1(8)}}></View>
                                <View style={[styles.boxView]}
                                >
                                    <TextView style={[styles.fontNomal]}>共享合伙人提成</TextView>
                                    <TextView style={[styles.fontPrice]}>{"¥ "+origolBonus}</TextView>
                                </View>
                            </View>

                            <View style={[styles.lineView]}>
                                <View style={[styles.boxView]}
                                >
                                    <TextView style={[styles.fontNomal]}>我销售可获</TextView>
                                    <TextView style={[styles.fontPrice]}>{"¥ "+strInrewardBonus}</TextView>
                                </View>
                                <View style={{width:Display.w1(8)}}></View>
                                {
                                    isStaff == 1 ?
                                        <View style={[styles.boxView]}
                                        >
                                            <TextView style={[styles.fontNomal]}>下级销售我可获</TextView>
                                            <TextView style={[styles.fontPrice]}>{"¥ "+strInrewardManagerBonus}</TextView>
                                        </View>
                                        :null
                                }
                            </View>
                        </View>
                }
            </View>

        );
    }
}

const styles = StyleSheet.create({
    bounceView:{
        width:Display.w1(375),
        height:Display.w1(92),
        borderRadius:8,
        backgroundColor:'#ffffff',
        paddingTop:Display.w1(8),
        paddingBottom:Display.w1(8),
        paddingRight:Display.w1(16),
        paddingLeft:Display.w1(16),

    },
    manageView:{
        width:Display.w1(375),
        height:Display.w1(148),
        borderRadius:8,
        backgroundColor:'#ffffff',
        paddingTop:Display.w1(8),
        paddingBottom:Display.w1(8),
        paddingRight:Display.w1(16),
        paddingLeft:Display.w1(16),
    },
    titleFont:{
        fontSize:16,
        color:global_mainColor.textBlack,
        fontWeight:'500'
    },

    fontNomal:{
        fontSize:14,
        color:'#A0A0A0',
    },
    fontPrice:{
        fontSize:14,
        color:global_mainColor.textBlack,
    },
    lineView:{
        flexDirection: 'row',
        alignItems: 'center',
        marginTop:Display.w1(8),
    },

    boxView:{
        width:Display.w1(167),
        height:Display.w1(48),
        backgroundColor:'#F6F7F8',
        borderRadius:4,
        justifyContent: 'center',
        alignItems: 'center',
    },

    boxBounceView:{
        width:Display.w1(343),
        height:Display.w1(48),
        backgroundColor:'#F6F7F8',
        borderRadius:4,
        justifyContent: 'center',
        alignItems: 'center',
    }

})

const mapStateToProps = (state) => {
    const { ChangeSkuMapReducer, StaffReducer } = state
    return {
        isStaffArray:StaffReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
    }

}
export default connect(mapStateToProps)(InrewardPrice);
