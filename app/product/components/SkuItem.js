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
 * 商品详情的其他sku
 */
class SkuItem extends PureComponent<{}> {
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
        let { data, changeSkuMapReducer } = this.props;
        if (!data || !data.product) {
            return null;
        }

        //let attachSpecList = data.attachSpecList;
        //let obj1 = {text:'味道',values:['甜的','苦的']};
        //let obj2 = {text:'桂小哥',values:['甜的','苦的']};
        //let specList = [obj1,obj2];

        let specList = data.product.attachSpecList;
        let selectData = changeSkuMapReducer[data.productCode];
        if(!specList || !selectData){
            return null;
        }
        let arr = [];
        //text='',value='',按text作为key，{text:'',value:''}作为值
        let selectArr = selectData.otherSelectMap;
        if(!selectArr || selectArr.length == 0){
            return null;
        }
        for (var i = 0; i < specList.length; i++) {
            var item = specList[i];
            if(item && item.text){
                let map = selectArr[item.text]
                var subArr = [];
                for (var j = 0; j < item.values.length; j++) {
                    var bIsSelect = false;
                    if(map && map.value && map.value == item.values[j]){
                        bIsSelect = true;
                    }
                    subArr.push(
                        <TouchableOpacity style={[styles.centerView, {
                            borderRadius: 28,
                            backgroundColor: bIsSelect ? "#e0efff" : "#f6f6f6",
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
                            }}>{item.values[j]}</TextView>
                        </TouchableOpacity>
                    );
                }
            }

            arr.push(
                <View style={[styles.line, styles.middle, {marginLeft: Display.w1(15), marginTop: Display.w1(15)}]}
                      key={i}>
                    <TextView style={{fontSize: 14, color: '#323232', maxWidth: Display.w1(60)}}>{item.text}</TextView>
                    <View style={[styles.line, styles.middle, {
                        marginLeft: Display.w1(12),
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
export default connect(mapStateToProps)(SkuItem);
