import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import PropTypes from "prop-types";
import React, {PureComponent} from "react";
import styles from "../../../../core/styles";
import api from "../../../../core/api";
import * as Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import ImageCache from "../../../../component/ImageCache";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMMerchantsItem extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { data, onPress, currentItemIndex, index, selected } = this.props;
        if (!data || data == null || data == undefined) {
            return null;
        }
        let image = '';
        let title = '';
        let name = '';
        let position = '';
        let business = '';
        let numberTeam = '';
        try{
            image = data.image ? data.image : '';
            title = data.title ? data.title : '';
            name = data.name ? data.name : '';
            position = data.position ? data.position : '';
            business = data.business ? data.business : '';
            numberTeam = data.numberTeam ? data.numberTeam : 0;
        }catch (e) {}

        return(
            <TouchableOpacity style={{width: screenW, height:Display.w1(82), paddingLeft: Display.w1(16), paddingRight: Display.w1(16), marginTop: Display.w1(12)}} onPress={()=>{onPress({item:data, index:index})}}>
                <View style={[styles.flex, styles.line, styles.middle, {borderRadius: Display.w1(12), backgroundColor: '#ffffff'}]}>
                    <View style={[styles.centerView,{height: Display.w1(60),marginLeft:Display.w1(12)}]}>
                        {
                            selected ?
                                <Image source={require('../../../../img/message/dot_selected.png')} style={[{width:20, height:20, tintColor:global_mainColor.mainColor}]}/>
                                :
                                <Image source={require('../../../../img/message/dot_select.png')} style={[{width:20, height:20, tintColor:'#a0a0a0'}]}/>
                        }
                    </View>
                    <View style={[styles.flex, styles.line, styles.middle,{marginLeft:Display.w1(12)}]}>
                        <View>
                            <ImageCache width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(image)} borderRadius={8}/>
                        </View>
                        <View  style={[{marginLeft: Display.w1(8)}]}>
                            <View style={[styles.center, {width: Display.w1(220), height: Display.w1(20)}]}>
                                <TextView style={[{fontSize: 15, color: '#27292B'}]} numberOfLines={1}>{title}</TextView>
                            </View>
                            <View style={[styles.center, {width: Display.w1(220), height: Display.w1(20)}]}>
                                <TextView style={[{fontSize: 13, color: '#858C96'}]} numberOfLines={1}>{name + '·' + position}</TextView>
                            </View>
                            <View style={[styles.line, styles.middle, {width: Display.w1(220), height: Display.w1(20)}]}>
                                <TextView style={[{fontSize: 11, color: '#858C96'}]} numberOfLines={1}>{business}</TextView>
                                <View style={[styles.centerView, {borderRadius: Display.w1(7), backgroundColor: '#F1F2F5', marginLeft: Display.w1(4), width: Display.w1(74), padding: 2 }]}>
                                    <TextView style={[{fontSize: 9, color: '#858C96'}]} numberOfLines={1}>团队人数{numberTeam}人</TextView>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>

        );
    }
}

IMMerchantsItem.propTypes = {
    data: PropTypes.object,
    onPress: PropTypes.func,
    index: PropTypes.number,
    selected: PropTypes.bool,
    currentItemIndex: PropTypes.number,
}

IMMerchantsItem.defaultProps = {
    data:null,
    onPress: null,
    index: 0,
    selected: false,
    currentItemIndex: 0,
}
