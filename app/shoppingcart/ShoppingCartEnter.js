import React, {PureComponent} from 'react';
import {
    DeviceEventEmitter,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../core/Display";
import api from '../core/api';
import styles from "../core/styles";
import RedBadge from '../component/RedBadge';
class ShoppingCartEnter extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            cartCount:api.d["cartCount"],
            showCard:true,
        };
    }
    static defaultProps = {
    };
    props : {
    };
    componentDidMount() {
        this.timerDelay = setTimeout(this.load,4500);
        this.shoppingCartSubmit = DeviceEventEmitter.addListener("shoppingCartSubmit", this.load);
        this.listener = DeviceEventEmitter.addListener("shoppingCartNum", this.listenerEvent);
        this.onLoginSuccess = DeviceEventEmitter.addListener("onLoginSuccess", this.load);
        this.loginOut = DeviceEventEmitter.addListener("Logout", ()=>{ this.setState({cartCount:0}); });
        this.reLoadCartNum = DeviceEventEmitter.addListener("reLoadCartNum", this.load);
    }

    componentWillUnmount() {
        this.listener.remove();
        this.onLoginSuccess.remove();
        this.reLoadCartNum.remove();
        this.shoppingCartSubmit.remove();
        this.loginOut.remove();
        this.timer && clearTimeout(this.timer)
        this.timerDelay && clearTimeout(this.timerDelay)
    }

    getCountSuccess =(status, resultCode, message, data)=>{
        if(data !=null && data !=undefined){
            this.setState({cartCount:data});
            api.save('cartCount',data,()=>{
                DeviceEventEmitter.emit('shoppingCartNum',api.d["cartCount"])
            });
        }
    }

    getCountError =(status, resultCode, message, data)=>{

    }
    load =(e)=>{
        if(api.d.user){
            api.cart_count(this.getCountSuccess,this.getCountError);
        }

    }

    listenerEvent =(e)=>{
        this.setState({cartCount:e});
    }


    showCard =()=>{
        this.setState({showCard:true});
    }

    hideCard =()=>{
        this.setState({showCard:false});
    }

    render() {
        return (
            <View>
                {
                    this.state.showCard ?
                        <TouchableOpacity style={[styles.centerView,{height:Display.w1(56), paddingRight: Display.w1(12)}]} onPress={()=>{
                            if(api.d.user){
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"ShoppingCartList"});
                            }else{
                                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login"});
                            }
                        }}>
                            <Image source={require('../img/merchant/cartEnter.png')} style={{width:Display.w1(44),height:Display.w1(44)}}></Image>
                            <RedBadge 
                                 type={'number'} count={this.state.cartCount} propsStyles={{
                                    top: Display.w1(1),
                                    left: Display.w1(30),
                                }}
                            />
                        </TouchableOpacity>:null
                }
            </View>

        );
    }
};

export default ShoppingCartEnter;