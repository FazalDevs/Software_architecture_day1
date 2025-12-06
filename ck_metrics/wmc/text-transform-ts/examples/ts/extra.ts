class User {
    name: string = "User";
    printName() { console.log(this.name); }
}

class DbConnector {
    dbConfig: string = "DB";
    connect() { console.log(this.dbConfig); }
}
