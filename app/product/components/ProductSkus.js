/**
 *
 */
import React, {PureComponent} from 'react';
import {TouchableOpacity, View} from "react-native";
import Display from "../../core/Display";
import PropTypes from 'prop-types';
import styles from "../../core/styles";
import TextView from "../../component/TextView";
import press from "../../core/press";
import {connect} from "react-redux";

/**
 * 商品详情的sku
 */
class ProductSkus extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
        }
    }

    componentDidMount(){
    }

    static defaultProps = {
        data:null,
        btnSpecSelect:null,
    };

    props : {
        data:any,
        btnSpecSelect:PropTypes.func,
    };

    callback = (data) =>{
        if(this.props.btnSpecSelect){
            this.props.btnSpecSelect(data);
        }
    }

    render() {
        let { data, specListArray, changeSkuMapReducer } = this.props;
        if (!data) {
            return null;
        }
        let specList = specListArray[data.productCode];
        let selectData = changeSkuMapReducer[data.productCode];
        if(!specList || !selectData){
            return null;
        }

        let arr = [];
        let selectArr = selectData.selectMap;
        for (var i = 0; i < specList.length; i++) {
            var item = specList[i];
            var subArr = [];
            for (var j = 0; j < item.productSpecs.length; j++) {
                var bIsSelect = false;
                for (var k = 0; k < selectArr.length; k++) {
                    if (selectArr[k] && selectArr[k].code == item.productSpecs[j].code) {
                        bIsSelect = true;
                        break;
                    }
                }
                subArr.push(
                    <TouchableOpacity style={[styles.centerView, {
                        borderRadius: 28,
                        backgroundColor: bIsSelect ? global_mainColor.mainColorOpacityBg : "#f6f6f6",
                        minWidth: Display.w1(60),
                        marginRight: Display.w1(12),
                        marginVertical: Display.w1(5),
                        paddingHorizontal: Display.w1(6),
                        paddingVertical: Display.w1(6),
                    }]} key={j}
                                      onPress={press.onPress(this.callback, {mIndex: i, sIndex: j})}
                    >
                        <TextView style={{
                            fontSize: 12,
                            color: bIsSelect ? global_mainColor.mainColor : global_mainColor.textBlack
                        }}>{item.productSpecs[j].value}</TextView>
                    </TouchableOpacity>
                );
            }
            arr.push(
                <View style={[styles.line, styles.middle, {marginLeft: Display.w1(12), marginTop: Display.w1(15)}]}
                      key={i}>
                    <View style={{height:'100%',maxWidth: Display.w1(60)}}>
                        <TextView style={{paddingVertical:Display.w1(10),fontSize: 14, color: '#323232', maxWidth: Display.w1(60)}}>{item.name}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {
                        marginLeft: Display.w1(16),
                        flexWrap: 'wrap',
                        maxWidth: Display.w1(280)
                    }]}>
                        {
                            subArr
                        }
                    </View>
                </View>
            )
        }

        return (
            <View>
                {arr}
            </View>
        );
    }
}
const mapStateToProps = (state) => {
    const {SpecListReducer, ChangeSkuMapReducer } = state
    return {
        specListArray:SpecListReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
    }

}
export default connect(mapStateToProps)(ProductSkus);
