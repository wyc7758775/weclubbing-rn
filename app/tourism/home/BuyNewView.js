import React from "react";
import {Text, TouchableOpacity, View} from "react-native";
import * as Display from "../../core/Display";
import PopupWindowW from "../components/PopupWindowW";

class BuyNewView extends React.PureComponent {

    constructor(props) {
        super(props);
    }

    renderContent = () => {
        return (
            <PopupWindowW visible={buyNowIsShow} style={{justifyContent: 'flex-end'}}>
                <View style={{
                    backgroundColor: 'orange',
                    height: Display.w1(buyNewViewHeight),
                    width: '100%',
                    borderTopRightRadius: Display.w1(12),
                    borderTopLeftRadius: Display.w1(12),
                    paddingHorizontal: Display.w1(16),
                    justifyContent: 'space-between'
                }}>
                    <View style={{
                        flexDirection: 'row',
                        height: Display.w1(48),
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <View style={{width: Display.w1(30)}}/>
                        <View>
                            <Text style={{color: '#37424D', fontSize: Display.w1(16), fontWeight: 'bold'}}>旅游订单</Text>
                        </View>
                        <View>
                            <TouchableOpacity onPress={() => this.buyNowBtn()} style={{
                                height: '100%',
                                width: Display.w1(30),
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <Text>关闭</Text>
                            </TouchableOpacity>
                        </View>

                    </View>

                    <View style={{justifyContent: 'flex-end', alignItems: 'flex-end'}}>
                        <TouchableOpacity style={{
                            width: Display.w1(351),
                            height: Display.w1(44),
                            justifyContent: 'center',
                            alignItems: 'center',
                            backgroundColor: '#F00B4D',
                            borderRadius: Display.w1(22)
                        }}>
                            <Text style={{color: '#fff', fontSize: Display.w1(16)}}>立即支付</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </PopupWindowW>
        );
    }

    render() {
        return (
            this.renderContent()
        );
    }
}

export default BuyNewView;
