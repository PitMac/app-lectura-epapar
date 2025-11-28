import AsyncStorage from "@react-native-async-storage/async-storage";

import { decode as atob } from "base-64";

const storeToken = async (authData, nameIdentity) => {
  try {
    await AsyncStorage.setItem(nameIdentity, JSON.stringify(authData));
  } catch (error) {}
};

const getToken = async (authIdentity) => {
  try {
    const userData = await AsyncStorage.getItem(authIdentity);
    const data = JSON.parse(userData);
    return data;
  } catch (error) {
    return {};
  }
};

const mergeStorage = async (data, nameIdentity) => {
  try {
    await AsyncStorage.mergeItem(nameIdentity, JSON.stringify(data));
    AsyncStorage.setItem;
  } catch (error) {}
};

const removeStoragePropFromObject = async (nameObject, propertie) => {
  try {
    const obj = await getToken(nameObject);
    delete obj[propertie];

    await storeToken(obj, nameObject);
  } catch (error) {}
};

const removeToken = async (authIdentity) => {
  try {
    const userData = await AsyncStorage.getItem(authIdentity);
    let data = JSON.parse(userData);
    if (data.encodetoken !== undefined) {
      data.encodetoken = undefined;
    }
    await storeToken(data, authIdentity);
    return true;
  } catch (error) {
    return false;
  }
};

const removeStorage = async (authIdentity) => {
  try {
    const data = await AsyncStorage.removeItem(authIdentity);
    return true;
  } catch (error) {
    return false;
  }
};

const informationJWT = async () => {
  const token = await getToken("configuration");
  const base64Url = token.encodetoken.split(".")[1];
  const decodedValue = JSON.parse(atob(base64Url));

  return decodedValue.data;
};

const decodeJWT = (chainToken) => {
  const base64Url = chainToken.split(".")[1];
  if (!base64Url) {
    return "";
  }
  const decodedValue = JSON.parse(atob(base64Url));
  return decodedValue.data;
};

const decodeJWTFechaexp = (chainToken) => {
  const base64Url = chainToken.split(".")[1];
  if (!base64Url) {
    return "";
  }
  const decodedValue = JSON.parse(atob(base64Url));
  return decodedValue;
};

const currentDate = () => {
  const today = new Date();
  let date = today.getDate();
  let month = today.getMonth() + 1;
  const year = today.getFullYear();

  if (date < 10) {
    date = "0" + date;
  }
  if (month < 10) {
    month = "0" + month;
  }

  return year + "-" + month + "-" + date;
};

const tomorroDays = (days) => {
  let tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + days);
  return tomorrow;
};

const secondsToDaysHoursMinsSec = (seconds) => {
  let days = Math.floor(seconds / (24 * 60 * 60));
  seconds -= days * (24 * 60 * 60);
  let hours = Math.floor(seconds / (60 * 60));
  seconds -= hours * (60 * 60);
  let minutes = Math.floor(seconds / 60);
  seconds -= minutes * 60;

  return (
    (0 < days ? days + "d, " : "") +
    hours +
    "h, " +
    minutes +
    "m y " +
    seconds +
    "s"
  );
};

const sumarDias = (fecha, dias) => {
  fecha.setDate(fecha.getDate() + dias);
  return fecha;
};

const calcularDiasAusencia = (fechaIni, fechaFin) => {
  var diaEnMils = 1000 * 60 * 60 * 24,
    desde = new Date(fechaIni.substr(0, 10)),
    hasta = new Date(fechaFin.substr(0, 10)),
    diff = hasta.getTime() - desde.getTime() + diaEnMils;
  return diff / diaEnMils;
};

const dateToYMD = (date) => {
  var d = date.getDate();
  var m = date.getMonth() + 1;
  var y = date.getFullYear();
  return "" + y + "-" + (m <= 9 ? "0" + m : m) + "-" + (d <= 9 ? "0" + d : d);
};

const specialCharactersIN = (replaceCharacter, joinCharacter, params) => {
  return params
    .map((value) => {
      return value.toString().replace(value, replaceCharacter);
    })
    .join(joinCharacter);
};

export {
  storeToken,
  getToken,
  removeToken,
  removeStorage,
  informationJWT,
  decodeJWT,
  currentDate,
  tomorroDays,
  secondsToDaysHoursMinsSec,
  specialCharactersIN,
  mergeStorage,
  removeStoragePropFromObject,
  sumarDias,
  calcularDiasAusencia,
  dateToYMD,
  decodeJWTFechaexp,
};
