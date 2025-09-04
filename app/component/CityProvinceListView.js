import React,{Component} from "react";
import styles from "../core/styles";
import {View, ScrollView, TouchableOpacity, ListView, Image, DeviceEventEmitter} from 'react-native';
import api from "../core/api";
import MultiView from "../component/multiview";
import Display from "../core/Display";
import TextView from "./TextView";
import press from "../core/press";
import constant from "../core/constant";
import Divider from "../component/Divider";
class CityProvinceListView extends Component<{}> {
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.state={
            status:'content',
            provinces:[],
            citys:this.ds.cloneWithRows([]),
            select:0,
        }

    }

    componentDidMount(){
       this.getProvinces();
    }

    getProvinces = () =>{
        api.provinceList("01",this.dataSuccess,this.dataError);
    }

    getCitys = (pcode) =>{
        if(pcode){
            api.provinceList(
                pcode,
                (status, resultCode, message, data)=>{
                    if(data){
                        for(var i = 0; i< data.length; i++){
                            data[i].pcode = pcode;
                        }
                        this.setState({citys:this.ds.cloneWithRows(data)});
                    }
                }
                ,this.dataError);
        }
    }

    dataSuccess=(status, resultCode, message, data)=>{
        if(data){
            this.setState({provinces:data});
            this.getCitys(data[0].code);
        }
    }

    dataError =(status, resultCode, message, data)=>{

    }

    selectProvince =(item)=>{
        this.setState({select:item.num});
        this.getCitys(item.code);
    }

    _cityNameClick=(city)=> {
        if(this.state.provinces){
            for(var i=0; i< this.state.provinces.length;i++){
                var province = this.state.provinces[i];
                if(province && province.code == city.pcode){
                    city.province = province.name;
                    break;
                }
            }
        }
        DeviceEventEmitter.emit('cityOnSelect',{city:city});
    }


    cityButton = (data) =>{

        var city = data;
        var w = constant.WINDOW.width *2/3 - 24;
       return(
           <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.selectProvince,{code:city.code})}>
               <View style={[styles.center,styles.middle,styles.padding2,{borderWidth:1,borderRadius:6,borderColor:'#f4f4f4',backgroundColor:'#A0A0A0',width:w,height:Display.w(120)}]}>
                   <TextView style={[styles.nomalDFontColor]}>{city.name}</TextView>
               </View>
           </TouchableOpacity>
       );
    }

    renderView =()=>{

        var provincesList = this.state.provinces;
        var arrProvice = [];

        for(var i=0;i<provincesList.length;i++){
            var item = provincesList[i];
            arrProvice.push(
                this.state.select == i ?
                <View key={"prov"+i} style={[styles.center,styles.middle,{backgroundColor:'#ffffff',height:Display.w(180)}]}>
                    <TextView style={[styles.fontBlue14]}>{item.name}</TextView>
                </View>:
                <TouchableOpacity key={"prov"+i}  activeOpacity={0.9} onPress={press.onPress(this.selectProvince,{num:i,code:item.code})}>
                <View style={[styles.center,styles.middle,{backgroundColor:'#F4F4F4',height:Display.w(180)}]}>
                    <TextView style={[styles.fontDeep14]}>{item.name}</TextView>
                </View>
                </TouchableOpacity>
            )
        }
        var w = (constant.WINDOW.width *2/3 - 32)/2;
        var citys= this.state.citys;
        // var citysLength = Math.ceil(citys.length/2);
        // var cityViews = []
        // for(var i=0;i<citysLength;i++){
        //     var views = [];
        //
        //     for(var j = 0;2*i+j<citys.length;j++){
        //         views.push(
        //             <TouchableOpacity key={citys[2*i+j].id+""} style={[styles.padding4]} activeOpacity={0.9} onPress={press.onPress(this._cityNameClick,data)}>
        //                 <View style={[styles.center,styles.middle,{borderWidth:1,borderRadius:6,borderColor:'#f4f4f4',backgroundColor:'#ffffff',width:w,height:w*2/5}]}>
        //                     <TextView style={[styles.nomalDFontColor]}>{citys[2*i+j].name}</TextView>
        //                 </View>
        //             </TouchableOpacity>
        //         )
        //     }
        //     cityViews.push(
        //         <View key = {"kk"+i} style={[styles.line,styles.middle]}>
        //             {views}
        //         </View>
        //     );
        // }


        return(
            <View style={[styles.container]}>
                <Divider backgroundColor={"#F4F4F4"}/>
                <View style={[styles.line,styles.flex]}>
                    <View style={{width:constant.WINDOW.width/4}}>
                    <ScrollView
                    showsVerticalScrollIndicator={false}
                    >
                    {arrProvice}
                    </ScrollView>
                    </View>

                    <ListView dataSource={citys}
                            renderRow={(data) => {
                                return(
                                   <TouchableOpacity key={data.id+""} style={[styles.padding4]} activeOpacity={0.9} onPress={press.onPress(this._cityNameClick,data)}>
                                       <View style={[styles.center,styles.middle,{borderWidth:1,borderRadius:6,borderColor:'#f4f4f4',backgroundColor:'#ffffff',width:w,height:w*2/5}]}>
                                           <TextView style={[styles.nomalDFontColor]}>{data.name}</TextView>
                                       </View>
                                   </TouchableOpacity>
                                )
                                }
                            }
                            enableEmptySections={true}
                            removeClippedSubviews={false}
                            contentContainerStyle={{padding:4,flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width*3/4}}
                            scrollEnabled={true}
                            initialListSize={citys._cachedRowCount}
                    />

                </View>
            </View>
        );


    }


    render() {
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView} />
        )
    }
}

export default CityProvinceListView;

