import React, { Component , useState } from 'react';
import {View, Text, StyleSheet, Button , FlatList , Alert, TouchableOpacity } from "react-native";
import color from "../component/multiview/color";
import NavView from "../core/NavView";

import TitleBar from "../component/TitleBar";


// const PreviewLayout = ({
//
//                            values,
//
//                        }) => (
//     <View style={{ padding: 10, flex: 1 }}>
//
//         <View style={styles.row}>
//             {values.map((value) => (
//                 <TouchableOpacity
//                     key={value}
//                     onPress={() => setSelectedValue(value)}
//                     style={[
//                         styles.button,
//                     ]}
//                 >
//                     <Text
//                         style={[
//                             styles.buttonLabel,
//                         ]}
//                     >
//                         {value}
//                     </Text>
//                 </TouchableOpacity>
//             ))}
//         </View>
//
//     </View>
// );

const styles = StyleSheet.create({

    textStyle: {
        margin: 0,
        color: "red",
        textAlign:'center',
        fontSize: 12,
    },
    buttonStyle: {
        backgroundColor: "goldenrod",
        color: "forestgreen",
    },
    buttonContainer: {
        flex: 1,
        height: 60,
        margin: 0,
        backgroundColor: "goldenrod",
    },
    container: {
        flex: 1,
        marginTop: 8,
        backgroundColor: "aliceblue",
    },
    // box: {
    //     width: 50,
    //     height: 50,
    // },
    // row: {
    //     flexDirection: "row",
    //     flexWrap: "wrap",
    // },
    // button: {
    //     paddingHorizontal: 8,
    //     paddingVertical: 6,
    //     borderRadius: 4,
    //     backgroundColor: "oldlace",
    //     alignSelf: "flex-start",
    //     marginHorizontal: "1%",
    //     marginBottom: 6,
    //     minWidth: "48%",
    //     textAlign: "center",
    // },
    // selected: {
    //     backgroundColor: "coral",
    //     borderWidth: 0,
    // },
    // buttonLabel: {
    //     fontSize: 12,
    //     fontWeight: "500",
    //     color: "coral",
    // },
    // selectedLabel: {
    //     color: "white",
    // },
    // label: {
    //     textAlign: "center",
    //     marginBottom: 10,
    //     fontSize: 24,
    // },

    row: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        backgroundColor: "yellowgreen",
    },
    buttonLabel: {
        fontSize: 12,
        fontWeight: "500",
        color: "coral",
    },


});



class TapView extends Component{

    constructor(props) {
        super(props);
    };

    static defaultProps = {
        valuesArr:[],
    };

    props : {
        valuesArr:[],
    };

    tapBtnTag(s){
        return s
    }

    render(){
        return(
            <View style={styles.row}>



                {this.props.valuesArr.map((value) => (
                    <TouchableOpacity
                        key={value}
                        onPress={() => {
                            this.tapBtnTag(value)
                    }}
                        //style={[styles.button, selectedValue === value && styles.selected]}
                    >
                        <Text
                            style={[
                                styles.buttonLabel,
                                //selectedValue === value && styles.selectedLabel,
                            ]}
                        >
                            {value}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        )
    }
}



const DATA = [
    {
        title: "Main dishes",
        data: ["Pizza", "Burger", "Risotto"]
    },
    {
        title: "Sides",
        data: ["French Fries", "Onion Rings", "Fried Shrimps"]
    },
    {
        title: "Drinks",
        data: ["Water", "Coke", "Beer"]
    },
    {
        title: "Desserts",
        data: ["Cheese Cake", "Ice Cream"]
    }
];

Item = ({ title }) => (
    <View style={styles.item}>
        <Text style={styles.title}>{title}</Text>
    </View>
);

export default class ATong2 extends NavView {

  render() {

      let tapView = <TapView valuesArr={["总客户量","近月客户量","近七日新增客户(人)","新增客户总数","新增收益","累计访问量"]}/>

        return (

            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="客户数据"/>

                {/*{tapView}*/}

                {/*<View style={{ flexDirection: "row" ,height: 50, backgroundColor: "red" }}>*/}

                {/*    <View style={styles.buttonContainer}>*/}
                {/*    <Button*/}
                {/*        onPress={() => {*/}
                {/*            this.props.navigation.goBack()*/}
                {/*        }}*/}
                {/*        title="总客户量"*/}
                {/*        color="forestgreen"*/}

                {/*    />*/}
                {/*        <Text style={styles.textStyle}>562人</Text>*/}
                {/*</View>*/}

                {/*    <View style={styles.buttonContainer}>*/}
                {/*        <Button*/}
                {/*            onPress={() => {*/}
                {/*                this.props.navigation.goBack()*/}
                {/*            }}*/}
                {/*            title="近月客户量"*/}
                {/*            color="forestgreen"*/}

                {/*        />*/}
                {/*        <Text style={styles.textStyle}>325人</Text>*/}
                {/*    </View>*/}

                {/*</View>*/}
                {/*<View style={{ flexDirection: "row" ,height: 50, backgroundColor: "red" }}>*/}
                {/*    <View style={styles.buttonContainer}>*/}
                {/*        <Button*/}
                {/*            onPress={() => {*/}
                {/*                this.props.navigation.goBack()*/}
                {/*            }}*/}
                {/*            title="近七日新增客户(人)"*/}
                {/*            color="forestgreen"*/}

                {/*        />*/}
                {/*        <Text style={styles.textStyle}>325人</Text>*/}
                {/*    </View>*/}
                {/*    <View style={styles.buttonContainer}>*/}
                {/*        <Button*/}
                {/*            onPress={() => {*/}
                {/*                this.props.navigation.goBack()*/}
                {/*            }}*/}
                {/*            title="新增客户总数"*/}
                {/*            color="forestgreen"*/}

                {/*        />*/}
                {/*        <Text style={styles.textStyle}>325人</Text>*/}
                {/*    </View>*/}
                {/*</View>*/}
                {/*<View style={{ flexDirection: "row" ,height: 50, backgroundColor: "red" }}>*/}
                {/*    <View style={styles.buttonContainer}>*/}
                {/*        <Button*/}
                {/*            onPress={() => {*/}
                {/*                this.props.navigation.goBack()*/}
                {/*            }}*/}
                {/*            title="新增收益"*/}
                {/*            color="forestgreen"*/}

                {/*        />*/}
                {/*        <Text style={styles.textStyle}>325人</Text>*/}
                {/*    </View>*/}
                {/*    <View style={styles.buttonContainer}>*/}
                {/*        <Button*/}
                {/*            onPress={() => {*/}
                {/*                this.props.navigation.goBack()*/}
                {/*            }}*/}
                {/*            title="累计访问量"*/}
                {/*            color="forestgreen"*/}

                {/*        />*/}
                {/*        <Text style={styles.textStyle}>325人</Text>*/}
                {/*    </View>*/}
                {/*</View>*/}



                {/*<Text style={styles.textStyle}>近七日新增客户(人)</Text>*/}
                {/*<Text style={styles.textStyle}>新增客户总数</Text>*/}
                {/*<Text style={styles.textStyle}>新增收益</Text>*/}
                {/*<Text style={styles.textStyle}>累计访问量</Text>*/}

                {/*<View style={styles.buttonContainer}>*/}
                {/*    <Button*/}
                {/*        onPress={() => {*/}
                {/*            this.props.navigation.goBack()*/}
                {/*        }}*/}
                {/*        title="返回"*/}
                {/*        color="forestgreen"*/}

                {/*    />*/}
                {/*</View>*/}



                <FlatList
                    data={DATA}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                />




            </View>
        );
    }
}
