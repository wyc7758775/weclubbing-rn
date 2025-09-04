import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import {DeviceEventEmitter, PanResponder, TouchableOpacity, View} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import TextView from "../../component/TextView";
import LinearGradient from "react-native-linear-gradient";
import {addToMyCollect} from "../../pages/myFavorite/assets/apis";
import Toast from "react-native-root-toast";
import api from "../../core/api";
class ListMerchantHead extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state={
            isFocus:false,
        }
    }

    static defaultProps = {
        data: null,
        onPress: null,
    };

    props: {
        data: any,
        onPress: PropTypes.func,
    };

    componentWillMount(): void {
        const { data } = this.props;
        api.storeFavoritesCount(data.merchantCode, (status, resultCode, message, data)=>{
            if(data){
                if(data >= 1){
                    this.setState({isFocus:true});
                } else {
                    this.setState({isFocus:false});
                }
            }else{
                this.setState({isFocus:false});
            }
        });
        //退出按钮监听
        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                if (!api.d.user) {
                    DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "Login", options: {notSwitchClient:true}});
                    return;
                }

                if(!this.state.isFocus){
                    let params = {
                        contentCode: data.merchantCode,
                        type: 'company'
                    }
                    addToMyCollect(params, (status, resultCode, message, data) => {
                        this.setState({isFocus: true})
                        Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
                    })
                }

            }
        });
    }

    render() {
        const { data } = this.props;
        const source = {uri:data && data.merchantHeadImg ? data.merchantHeadImg:''}
        const name = data && data.merchantName ? data.merchantName:'企业名称';
        const isFocus = this.state.isFocus;
        return (
            <View style={[
                styles.line,
                styles.middle,
                {
                    backgroundColor:'rgba(39,41,43,0.5)',
                    borderRadius:Display.w1(30),
                    height:Display.w1(48),
                    maxWidth:Display.w1(280),
                    paddingLeft:Display.w1(5),
                    paddingRight:Display.w1(5),
                }
            ]
            }>
                <ImageCache
                    width={Display.w1(40)}
                    height={Display.w1(40)}
                    borderRadius={Display.w1(24)}
                    source={source}></ImageCache>
                <View style={[styles.line,{marginLeft:Display.w1(6)}]}>
                    <TextView
                        numberOfLines={1}
                        style={{
                        fontSize:15,
                        color:"#ffffff",
                        width:Display.w1(100)
                    }}
                    >{name}</TextView>
                    <View
                        style={{width:Display.w1(48)}}
                        {...this._panResponder.panHandlers}
                    >
                        <LinearGradient colors={["#FF8F48", "#FF3B30"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                        style={[styles.centerView, {
                                            borderRadius:Display.w1(12),
                                            height:Display.w1(24),
                                            width:Display.w1(48)
                                        }]}
                        >
                            <TextView style={{color:"#ffffff",fontSize:13}}>{isFocus ? '已关注':'关注'}</TextView>
                        </LinearGradient>
                    </View>


                </View>

            </View>
        );
    }
}
export default ListMerchantHead;