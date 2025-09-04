import React,{Component} from "react";
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";
import styles from "../core/styles"
import press from "../core/press"
import Toast from "react-native-root-toast";
import api from "../core/api"
import TextView from "./TextView";
class FavoriteButton extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            favorite:false,
        }
    }

    static defaultProps = {
        userId:"",
        data:null,
        width:26,
        tintColor:'#999999',
        callback:null,
        btnStyle:0,
        onPressNoLogin:null,
    };
    props : {
        userId:PropTypes.string,
        data:any,
        width:PropTypes.number,
        tintColor:PropTypes.string,
        callback:PropTypes.func,
        btnStyle:PropTypes.number,
        onPressNoLogin:PropTypes.func,
    };
    componentDidMount() {
        //收到监听
        this.favoriteReTest = DeviceEventEmitter.addListener('FocusStore', this.favoriteReloadEvent);
        this.info();
    }

    componentWillUnmount() {
        this.favoriteReTest.remove();
    }

    favoriteReloadEvent = (e) => {
        this.info();
    }

    info =()=>{
        if(api.d.user && this.props.data && this.props.data.code){
            api.storeFavoritesCount(this.props.data.code, this.infoSuccess, this.infoError);
        }
    }

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            if(data == 1){
                this.setState({favorite:true});
                if(this.props.callback){
                    this.props.callback(true);
                }
            } else {
                this.setState({favorite:false});
                if(this.props.callback){
                    this.props.callback(false);
                }
            }

        }else{
            this.setState({favorite:false});
            if(this.props.callback){
                this.props.callback(false);
            }
        }
    };

    infoError = (status, resultCode, message, data) => {
        console.warn(message, data);
    };

    favorite = () => {
        if(!api.d.user || api.d.user && api.d.user.id == this.props.data.userId)
        {
            if (this.props.onPressNoLogin){
                this.props.onPressNoLogin();
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login", options:null});
            return;
        }

        if (this.props.data){
            // console.warn('lll==' + this.props.data.code);
            let params = {};
            params.title = this.props.data.name;
            params.storeCode = this.props.data.code;
            api.addStoreFavorites(params, this.favoriteSuccess, this.favoriteError);
        }
        // api.personalFollow(this.props.userId, this.favoriteSuccess, this.favoriteError);
    };

    favoriteSuccess = (status, resultCode, message, data) => {
        Toast.show("关注成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('favoriteReload',null);
        this.setState({favorite:true});
        if(this.props.callback){
            this.props.callback(true);
        }

    };

    favoriteError = (status, resultCode, message, data) => {
        this.info();
        //Toast.show("关注失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    unfavorite = () => {
        if(!api.d.user || api.d.user && api.d.user.id == this.props.userId)
        {
            if (this.props.onPressNoLogin){
                this.props.onPressNoLogin();
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"Login", options:null});
            return;
        }
        api.personalUnfollow(this.props.userId, this.unfavoriteSuccess, this.unfavoriteError);
    };

    unfavoriteSuccess = (status, resultCode, message, data) => {
        Toast.show("取消关注成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('favoriteReload',null);
        this.setState({favorite:false});
        if(this.props.callback){
            this.props.callback(false);
        }
    };

    unfavoriteError = (status, resultCode, message, data) => {
        this.info();
        //Toast.show("取消关注失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    render(){
        let favorite = this.state.favorite;
        var text = favorite ? '已关注' : '+ 关注';
        var color = favorite ? '#BFBFBF' :global_mainColor.mainColor;

        var btnArr = [];

        let btnStyle = <View style={[styles.centerView, {width:60, height:30, borderRadius:2, backgroundColor:color}]}>
            <TextView style={[styles.fontSize14, {color:'#ffffff'}]}>{text}</TextView>
        </View>;
        btnArr.push(btnStyle);

        let btnStyle1 = <View style={[styles.centerView, {width:40, height:18, borderRadius:20, backgroundColor:color}]}>
            <TextView style={[styles.fontSize10, {color:'#ffffff'}]}>{text}</TextView>
        </View>
        btnArr.push(btnStyle1);

        let btnStyle2 = favorite ?
            <View style={[styles.centerView, {width:this.props.width + 20}]}>
                <Image style={{width:this.props.width, height:this.props.width}} source={ require('../img/mine/MineFavorite1.png') }/>
                <TextView style={{fontSize:14, color:'#808080', marginTop:5}}>{'已关注'}</TextView>
            </View>
            :
            <View style={[styles.centerView, {width:this.props.width + 20}]}>
                <Image style={{width:this.props.width, height:this.props.width}} source={ require('../img/mine/MineFavorite.png') }/>
                <TextView style={{fontSize:14, color:'#808080', marginTop:5}}>{'关注'}</TextView>
            </View>
        btnArr.push(btnStyle2);

        var btnFavorite = btnArr[this.props.btnStyle];

        return(
            <View>
                {
                    <TouchableOpacity onPress={press.onLogin(favorite ? this.unfavorite : this.favorite)}>
                        {
                            btnFavorite
                        }
                    </TouchableOpacity>
                }
            </View>
        )
    }

}



export default FavoriteButton;
