import React,{Component} from "react";
import api from "../core/api";
import Pinyin from "./Pinyin";
import {
    View,
    TouchableOpacity,
    ListView,
    Image,
    PanResponder,
    Platform,
    FlatList,
    DeviceEventEmitter,
    Text
} from 'react-native';
import press from "../core/press";
import styles from "../core/styles";
import TextView from "./TextView";
import constant from "../core/constant";
import Divider from "./Divider";
import MultiView from "../component/multiview";
import List
    from "../large_list/Components/List";
const SECTIONHEIGHT = 50;
const ROWHEIGHT = 50;
const WordHeight = 17;
const MBottom =(constant.WINDOW.height - WordHeight*27)/4;

var totalheight = [];//每个字母对应的城市和字母的总高度
var defaultLetter = ["*","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];
class CityIndexListView extends React.PureComponent<{}> {
    constructor(props) {
        super(props);
        this.itemHeight = constant.WINDOW.width/12 +64;

        var getSectionData = (dataBlob, sectionID) => {
            return sectionID;
        };
        var getRowData = (dataBlob, sectionID, rowID) => {
            return dataBlob[sectionID][rowID];
        };
        this.ds = new ListView.DataSource({
            getRowData: getRowData,
            getSectionHeaderData: getSectionData,
            rowHasChanged: (row1, row2) => row1 !== row2,
            sectionHeaderHasChanged: (s1, s2) => s1 !== s2,
        });
        this.state = {
            letters: [],
            letterList:[],
            cityList:[],
            searchCity:null,
            showLettersBg:false,
            status:'loading',
            cunrrentIndex:-1,
            loadIndex:26,
            showIndex:false,
            dataList:{"A":[],"B":[],"C":[],"D":[],"E":[],"F":[],"G":[],"H":[],"I":[],"J":[],"K":[],"L":[]
                ,"M":[],"N":[],"O":[],"P":[],"Q":[],"R":[],"S":[],"T":[],"U":[],"V":[],"W":[],"X":[],"Y":[],"Z":[]},
        };
        this.count = 0;
        this.currentIndex = -1;
        this.dataList = {"A":[],"B":[],"C":[],"D":[],"E":[],"F":[],"G":[],"H":[],"I":[],"J":[],"K":[],"L":[]
            ,"M":[],"N":[],"O":[],"P":[],"Q":[],"R":[],"S":[],"T":[],"U":[],"V":[],"W":[],"X":[],"Y":[],"Z":[]};
        this.dataListIndex = {"*":0,"A":1,"B":0,"C":0,"D":0,"E":0,"F":0,"G":0,"H":0,"I":0,"J":0,"K":0,"L":0
            ,"M":0,"N":0,"O":0,"P":0,"Q":0,"R":0,"S":0,"T":0,"U":0,"V":0,"W":0,"X":0,"Y":0,"Z":0};
    }

    static defaultProps = {
        callback: null,
    };
    props : {
        callback:PropTypes.func,
    };
    componentWillMount(){


    }
    componentDidMount(){
        // this.timer = setTimeout(this.loadAllData,300);
        // this.timer1 = setInterval(this.counter,1000);
        // this.timer2 = setTimeout(this.loadAll,3000);
        this.loadCityList();
    }

    componentWillUnmount(){
        // if(this.timer){
        //     clearTimeout(this.timer);
        // }
        // if(this.timer1){
        //     clearInterval(this.timer1);
        // }
        // if(this.timer2){
        //     clearInterval(this.timer2);
        // }
    }

    loadAllData=()=>{
        //this.setState({loadIndex:26});

    }

    loadAll =()=>{
        this.setState({status:'content'});
    }

    counter=()=>{
        if(this.count<0){
            if(this.state.showIndex){
                this.setState({showIndex:false});
            }
        }else{
            this.count = this.count -1;
        }
    }

    //获取城市数据
    loadCityList = () => {
        let list = api.d.cityList;
        if(list != null && list != undefined  && list.length > 0){
            this.loadCity();
        } else {
            api.cityList(this.getCityList, this.getCityList);
        }
    };

    getCityList = (status, resultCode, message, data) => {
        this.setState({status:'content'})
        this.loadCity();
    };

    loadCity = () =>{
        var cityList = api.d.cityList;
        for(var i=0;i<cityList.length;i++){
                var city = cityList[i].name.split("");
                var key = Pinyin.getCamelChars(city[0]);
                if(this.dataList[key]){
                    this.dataList[key].push(cityList[i]);
                }else{
                    this.dataList[key] = [];
                    this.dataList[key].push(cityList[i]);
                }
        }

        //删除无用的key
        for(let key in this.dataList){
            if(this.dataList[key] && this.dataList[key].length == 0){
                delete this.dataList[key];
            }
        }

        let cityArr = [];
        let letterArr = ['*'];
        for(let key in this.dataList){
            let arr = this.dataList[key];
            let parameter = {};
            parameter.sortLetters = key;
            parameter.items = arr;
            letterArr.push(key);
            cityArr.push(parameter);
        }

        totalheight["*"] = this.itemHeight;
        let sectionIDs = Object.keys(this.dataList);
        this.setState({
            letters: sectionIDs,
            letterList:letterArr,
            cityList:cityArr,
            status:'content'
        });
    }

    _cityNameClick=(city)=> {
        DeviceEventEmitter.emit('cityOnSelect',{city:city});
    }

    _headerView =()=> {
        let cur = [];
        if(api.d.locationCity){
            cur.push(
                <View key={"city"} style={[styles.padding8,styles.middle,styles.center]}>
                    <TouchableOpacity onPress={press.onPress(this._cityNameClick, api.d.locationCity)}>
                        <View style={[styles.middle,styles.line,styles.center,{width:constant.WINDOW.width/4,height:constant.WINDOW.width/10,backgroundColor:"#ffffff",borderRadius:5}]}>
                            <Image source = {require("../img/all_normal_location.png")} style={[{width:16,height:16, tintColor:'#A0A0A0'}]}></Image>
                            <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={{padding:8,color:'#323232'}}>{api.d.locationCity.name}</TextView>
                        </View>
                    </TouchableOpacity>
                    <View style={{flex:1}}></View>
                </View>
            )
        }
        let citys = api.d.historyCity;

        if(citys){
            for(let i = citys.length-1;i>=0;i--){
                let city = citys[i];
                if(city){
                    if(!api.d.locationCity || api.d.locationCity.name != city.name){
                        cur.push(
                            <View key={"city"+i} style={[styles.padding8,styles.middle,styles.center]}>
                                <TouchableOpacity onPress={press.onPress(this._cityNameClick, city)}>
                                    <View style={[styles.middle,styles.line,styles.center,{width:constant.WINDOW.width/4,height:constant.WINDOW.width/10,backgroundColor:"#ffffff",borderRadius:5}]}>
                                        <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={{padding:8,color:'#323232'}}>{city.name}</TextView>
                                    </View>
                                </TouchableOpacity>
                                <View style={{flex:1}}></View>
                            </View>
                        )
                    }
                }
            }
        }

        return(
            <View key={"top"+0} style={[{height:this.itemHeight,backgroundColor:'#F4F4F4'}]}>
                <TextView style={[styles.title, styles.padding8]}>定位/最近访问</TextView>
                <View style={[styles.line,styles.middle,styles.paddingBottom8]}>
                    {cur}
                </View>
                <Divider/>
            </View>
        );
    }

    _renderSection = (index) => {
        const contact = this.state.cityList[index];
        return (
            <View style={{
                paddingLeft: 10,
                width: constant.WINDOW.width,
                height:ROWHEIGHT,
                backgroundColor: '#F4F4F4',}}>
                <View style={[styles.line,styles.middle,{height:ROWHEIGHT-2}]}>
                    <TextView style={{fontSize:16,color: styles.nomalFontColor.color}}>{contact.sortLetters}</TextView>
                </View>
            </View>
        )
    }

    _renderHeightItem = () => {
        return ROWHEIGHT;
    }

    _renderListRow = ({ section: section, row: row }) => {
        const cityJson = this.state.cityList[section].items[row];
        return (
            <View style={{
                width: constant.WINDOW.width,
                height:ROWHEIGHT,
                backgroundColor: '#ffffff',
            }}>
                <TouchableOpacity
                    style={{height: ROWHEIGHT,
                        width: constant.WINDOW.width-50,
                        paddingLeft: 10,
                        paddingRight: 30,
                        borderBottomColor: '#F4F4F4',
                        borderBottomWidth: 0.5,
                        backgroundColor:'#ffffff'
                    }}
                    onPress={()=> {
                        this._cityNameClick(cityJson);
                    }}>
                    <View style={[styles.line,styles.middle,{height:ROWHEIGHT-2}]}>
                        <TextView style={{color:"#323232",
                            width:constant.WINDOW.width,marginLeft:8}}>{cityJson.name}</TextView>
                    </View>
                </TouchableOpacity>
            </View>

        )

    }

    _UpPullRefresh = _ => {
        this._list.endUpPullRefresh()
    }


    renderView = () => {

        return(
            <View style={[ {flex: 1,
                flexDirection: 'column',
                backgroundColor: '#F4F4F4'}]}>
                <Divider/>
                <View style={{flex: 1}}>
                    <List
                        showHeader={true}
                        dataArray={this.state.cityList}
                        HeaderHeight={this.itemHeight}
                        Section_Height={ROWHEIGHT}
                        indexArray={this.state.letterList}
                        ref={ref => (this._list = ref)}
                        letterShow={true}
                        renderHeader={this._headerView}
                        renderSection={this._renderSection}
                        renderItem={this._renderListRow}
                        ItemHeight={this._renderHeightItem}
                        Index_Height={ROWHEIGHT}
                    />
                </View>
            </View>
        )
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}

export default CityIndexListView;
