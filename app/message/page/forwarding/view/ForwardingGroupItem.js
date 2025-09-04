import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import * as Display from "../../../../core/Display";
import styles from "../../../../core/styles";
import ImageCache from "../../../../component/ImageCache";
import api from "../../../../core/api";
import TextView from "../../../../component/TextView";
import PropTypes from "prop-types";
import constant
    from "../../../../core/constant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class ForwardingGroupItem extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { data, onPress, editor, selected } = this.props;
        if (!data || data == null || data == undefined) {
            return null;
        }
        let headimg = '';
        let title = '';
        try{
            headimg = data.headimg ? data.headimg : '';
            title = data.name ? data.name : '';
        }catch (e) {}
        return(
            <TouchableOpacity
                style={[styles.line,styles.middle,{
                    height: Display.w1(48),
                    width: constant.WINDOW.width,
                    padding: 8,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,}]}
                onPress={()=> {
                    onPress(data);
                }}>
                {
                    editor ?
                        <View style={[{marginLeft: Display.w1(8)}]}>
                            {
                                selected ?
                                    <Image source={require('../../../../img/message/dot_selected.png')} style={[{width:16, height:16, tintColor:global_mainColor.mainColor}]}/>
                                    :
                                    <Image source={require('../../../../img/message/dot_select.png')} style={[{width:16, height:16, tintColor:'#a0a0a0'}]}/>
                            }
                        </View> : null
                }
                <View style={[{marginLeft: Display.w1(16)}]}>
                    <ImageCache thumbnailRatio={1.2} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(6)} source={api.toSource(headimg)}/>
                </View>
                <View style={[styles.line,styles.middle,{marginLeft:Display.w1(12),maxWidth:Display.w1(245)}]}>
                    <TextView style={{color:"#323232", fontSize:14}} numberOfLines={2}>{title}</TextView>
                </View>
            </TouchableOpacity>
        );
    }
}

ForwardingGroupItem.propTypes = {
    data: PropTypes.object,
    onPress: PropTypes.func,
    index: PropTypes.number,
    currentItemIndex: PropTypes.number,
    editor: PropTypes.bool,
    selected: PropTypes.bool,
}

ForwardingGroupItem.defaultProps = {
    data:null,
    onPress: null,
    index: 0,
    currentItemIndex: 0,
    editor: false,
    selected: false,
}
