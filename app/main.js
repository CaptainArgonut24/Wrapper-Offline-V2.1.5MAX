var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/@octanuary/httpz/lib/util/errors.json
var require_errors = __commonJS({
  "node_modules/@octanuary/httpz/lib/util/errors.json"(exports2, module2) {
    module2.exports = {
      invalidUrlType: "URL must have type 'string | string[] | RegExp'.",
      invalidMethod: "Method array must contain a valid method."
    };
  }
});

// node_modules/@octanuary/httpz/lib/core/group.js
var require_group = __commonJS({
  "node_modules/@octanuary/httpz/lib/core/group.js"(exports2, module2) {
    var http3 = require("http");
    var errors = require_errors();
    module2.exports = class Group2 {
      /**
       * 
       * @param {HttpzOptions} options 
       */
      constructor(options = {
        strictUrl: true,
        matchPathname: true,
        catchUnhandledExceptions: false
      }) {
        this.middlewares = [];
        this.options = options;
      }
      /**
       * 
       * @param {Group | ServerCallback} param1 
       * @returns {this}
       */
      add(param1) {
        if (param1 instanceof Group2) {
          this.middlewares.push(...param1.middlewares);
        } else if (typeof param1 == "function") {
          this.middlewares.push(param1);
        } else {
          throw new Error("Expected type 'httpz.Group | function' for param1. Got " + typeof param1);
        }
        return this;
      }
      /**
       * 
       * @param {string | string[]} method 
       * @param {string | string[] | RegExp} url 
       * @param  {...ServerCallback[]} callbacks 
       * @returns {this}
       */
      route(method, url2, ...callbacks) {
        if (typeof method == "string") {
          method = [method.toUpperCase()];
        } else if (Array.isArray(method)) {
          method = method.map((m) => m.toUpperCase());
        } else {
          throw new Error("Expected type 'string | string[]' for method. Got " + typeof method);
        }
        const validMethods = method.some((m) => http3.METHODS.includes(m));
        if (!validMethods) {
          throw new Error(errors.invalidMethod);
        }
        if (typeof url2 == "string") {
          url2 = [url2];
        } else if (!Array.isArray(url2) && !(url2 instanceof RegExp)) {
          throw new TypeError(errors.invalidUrlType);
        }
        this.middlewares.push({
          method,
          url: url2,
          callbacks
        });
        return this;
      }
    };
  }
});

// node_modules/@octanuary/httpz/lib/core/request.js
var require_request = __commonJS({
  "node_modules/@octanuary/httpz/lib/core/request.js"(exports2, module2) {
    var { IncomingMessage } = require("http");
    module2.exports = class Request extends IncomingMessage {
      constructor(socket) {
        super(socket);
        return this;
      }
      initialize() {
        this.parsedUrl = new URL(this.url, `http://${this.headers.host}`);
        this.query = Object.fromEntries(this.parsedUrl.searchParams);
        this.cookies = {};
        if (this.headers.cookie) {
          this.headers.cookie.split(";").forEach((v) => {
            let [name, val] = v.split("=");
            if (name.startsWith(" ")) {
              name = name.substring(1);
            }
            this.cookies[name] = val;
          });
        }
        return this;
      }
    };
  }
});

// node_modules/@octanuary/httpz/lib/core/response.js
var require_response = __commonJS({
  "node_modules/@octanuary/httpz/lib/core/response.js"(exports2, module2) {
    var { ServerResponse } = require("http");
    module2.exports = class Response extends ServerResponse {
      constructor(req) {
        super(req);
      }
      /**
       * 
       * @param  {...[status: number, data: any, ...value: any[]]} args 
       * @returns {this}
       */
      assert(...args) {
        const res = args.splice(0, 2);
        for (const valIn in args) {
          const value = args[valIn];
          if (!!value) {
            continue;
          }
          this.status(res[0]);
          if (typeof res[1] == "object") {
            this.json(res[1]);
          } else {
            this.end(res[1]);
          }
          throw { httpz_silent_assertion: true };
        }
        return this;
      }
      /**
       * 
       * @param {object} data 
       * @returns {this}
       */
      json(data) {
        const json = JSON.stringify(data);
        this.setHeader("Content-Type", "application/json");
        this.end(json);
        return this;
      }
      /**
       * 
       * @param {number | string} param1 
       * @param {?string} param2 
       * @returns 
       */
      redirect(param1, param2) {
        let status = 302;
        let route = "";
        if (typeof param1 == "number") {
          status = param1;
          if (typeof param2 == "string") {
            route = param2;
          } else {
            throw new Error("Expected type 'string' for param2 if param1 is type 'number'. Got " + typeof param1);
          }
        } else if (typeof param1 == "string") {
          route = param1;
        } else {
          throw new Error("Expected type 'number' (status code) or 'string' (pathname) for param1. Got " + typeof param1);
        }
        this.status(status);
        this.setHeader("Location", route);
        this.end();
        return this;
      }
      /**
       * 
       * @param {number} status 
       * @returns {this}
       */
      status(status) {
        this.statusCode = status;
        return this;
      }
    };
  }
});

// node_modules/@octanuary/httpz/lib/core/server.js
var require_server = __commonJS({
  "node_modules/@octanuary/httpz/lib/core/server.js"(exports2, module2) {
    var http3 = require("http");
    var Group2 = require_group();
    var Request = require_request();
    var Response = require_response();
    http3.METHODS.push("*");
    module2.exports = class Server extends Group2 {
      /**
       * 
       * @param {?HttpzOptions} options 
       */
      constructor(options) {
        super(options);
        this.server = http3.createServer(
          {
            IncomingMessage: Request,
            ServerResponse: Response
          },
          (req, res) => this.filter(this, req, res)
        );
      }
      listen(...a) {
        this.server.listen(...a);
      }
      /**
       * 
       * @param {this} that 
       * @param {Request} req 
       * @param {Response} res 
       */
      async filter(that, req, res) {
        req.initialize();
        let matches = [];
        for (const route of that.middlewares) {
          if (typeof route == "function") {
            matches.push(route);
            continue;
          }
          const reqMethod = req.method;
          const routeMethods = route.method;
          const methodMatch = routeMethods[0] == "*" || routeMethods.includes(reqMethod);
          let reqUrl = req.parsedUrl.pathname;
          let routeUrls = route.url;
          let matchFound = false;
          let urlToMatch = this.options.matchPathname == false ? req.url : reqUrl;
          if (routeUrls instanceof RegExp) {
            const urlMatches = urlToMatch.match(routeUrls);
            if (urlMatches) {
              req.matches = urlMatches;
              matchFound = true;
            }
          } else {
            for (let url2 of routeUrls) {
              if (!that.options.strictUrl) {
                urlToMatch = urlToMatch.toLowerCase();
                url2 = url2.toLowerCase();
              }
              if (url2 == "*" || url2 === urlToMatch) {
                matchFound = true;
                break;
              }
            }
          }
          if (methodMatch && matchFound) {
            matches.push(...route.callbacks);
          }
          continue;
        }
        if (matches.length > 0) {
          let x = -1;
          async function next() {
            x++;
            try {
              if (x >= matches.length) {
                return;
              }
              await matches[x](req, res, next);
            } catch (e) {
              if (!(typeof e == "object" && e.httpz_silent_assertion)) {
                if (!that.options.catchUnhandledExceptions) {
                  throw e;
                } else {
                  console.error("Unhandled exception caught:", e);
                }
              }
              if (!res.writableEnded) {
                res.status(500);
                res.end();
              }
            }
          }
          next();
        } else {
          console.log(req.method, req.parsedUrl.pathname, this.middlewares);
        }
      }
    };
  }
});

// node_modules/@octanuary/httpz/lib/index.js
var require_lib = __commonJS({
  "node_modules/@octanuary/httpz/lib/index.js"(exports2, module2) {
    var Group2 = require_group();
    var Request = require_request();
    var Response = require_response();
    var Server = require_server();
    module2.exports = {
      Group: Group2,
      Request,
      Response,
      Server
    };
  }
});

// node_modules/strtok3/lib/FsPromise.js
var require_FsPromise = __commonJS({
  "node_modules/strtok3/lib/FsPromise.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.readFile = exports2.writeFileSync = exports2.writeFile = exports2.read = exports2.open = exports2.close = exports2.stat = exports2.createReadStream = exports2.pathExists = void 0;
    var fs15 = require("fs");
    exports2.pathExists = fs15.existsSync;
    exports2.createReadStream = fs15.createReadStream;
    async function stat(path10) {
      return new Promise((resolve2, reject2) => {
        fs15.stat(path10, (err, stats) => {
          if (err)
            reject2(err);
          else
            resolve2(stats);
        });
      });
    }
    exports2.stat = stat;
    async function close(fd) {
      return new Promise((resolve2, reject2) => {
        fs15.close(fd, (err) => {
          if (err)
            reject2(err);
          else
            resolve2();
        });
      });
    }
    exports2.close = close;
    async function open(path10, mode) {
      return new Promise((resolve2, reject2) => {
        fs15.open(path10, mode, (err, fd) => {
          if (err)
            reject2(err);
          else
            resolve2(fd);
        });
      });
    }
    exports2.open = open;
    async function read(fd, buffer, offset, length, position) {
      return new Promise((resolve2, reject2) => {
        fs15.read(fd, buffer, offset, length, position, (err, bytesRead, _buffer) => {
          if (err)
            reject2(err);
          else
            resolve2({ bytesRead, buffer: _buffer });
        });
      });
    }
    exports2.read = read;
    async function writeFile(path10, data) {
      return new Promise((resolve2, reject2) => {
        fs15.writeFile(path10, data, (err) => {
          if (err)
            reject2(err);
          else
            resolve2();
        });
      });
    }
    exports2.writeFile = writeFile;
    function writeFileSync2(path10, data) {
      fs15.writeFileSync(path10, data);
    }
    exports2.writeFileSync = writeFileSync2;
    async function readFile(path10) {
      return new Promise((resolve2, reject2) => {
        fs15.readFile(path10, (err, buffer) => {
          if (err)
            reject2(err);
          else
            resolve2(buffer);
        });
      });
    }
    exports2.readFile = readFile;
  }
});

// node_modules/peek-readable/lib/EndOfFileStream.js
var require_EndOfFileStream = __commonJS({
  "node_modules/peek-readable/lib/EndOfFileStream.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.EndOfStreamError = exports2.defaultMessages = void 0;
    exports2.defaultMessages = "End-Of-Stream";
    var EndOfStreamError = class extends Error {
      constructor() {
        super(exports2.defaultMessages);
      }
    };
    exports2.EndOfStreamError = EndOfStreamError;
  }
});

// node_modules/peek-readable/lib/Deferred.js
var require_Deferred = __commonJS({
  "node_modules/peek-readable/lib/Deferred.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Deferred = void 0;
    var Deferred = class {
      constructor() {
        this.resolve = () => null;
        this.reject = () => null;
        this.promise = new Promise((resolve2, reject2) => {
          this.reject = reject2;
          this.resolve = resolve2;
        });
      }
    };
    exports2.Deferred = Deferred;
  }
});

// node_modules/peek-readable/lib/StreamReader.js
var require_StreamReader = __commonJS({
  "node_modules/peek-readable/lib/StreamReader.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.StreamReader = exports2.EndOfStreamError = void 0;
    var EndOfFileStream_1 = require_EndOfFileStream();
    var Deferred_1 = require_Deferred();
    var EndOfFileStream_2 = require_EndOfFileStream();
    Object.defineProperty(exports2, "EndOfStreamError", { enumerable: true, get: function() {
      return EndOfFileStream_2.EndOfStreamError;
    } });
    var maxStreamReadSize = 1 * 1024 * 1024;
    var StreamReader = class {
      constructor(s) {
        this.s = s;
        this.deferred = null;
        this.endOfStream = false;
        this.peekQueue = [];
        if (!s.read || !s.once) {
          throw new Error("Expected an instance of stream.Readable");
        }
        this.s.once("end", () => this.reject(new EndOfFileStream_1.EndOfStreamError()));
        this.s.once("error", (err) => this.reject(err));
        this.s.once("close", () => this.reject(new Error("Stream closed")));
      }
      /**
       * Read ahead (peek) from stream. Subsequent read or peeks will return the same data
       * @param uint8Array - Uint8Array (or Buffer) to store data read from stream in
       * @param offset - Offset target
       * @param length - Number of bytes to read
       * @returns Number of bytes peeked
       */
      async peek(uint8Array, offset, length) {
        const bytesRead = await this.read(uint8Array, offset, length);
        this.peekQueue.push(uint8Array.subarray(offset, offset + bytesRead));
        return bytesRead;
      }
      /**
       * Read chunk from stream
       * @param buffer - Target Uint8Array (or Buffer) to store data read from stream in
       * @param offset - Offset target
       * @param length - Number of bytes to read
       * @returns Number of bytes read
       */
      async read(buffer, offset, length) {
        if (length === 0) {
          return 0;
        }
        if (this.peekQueue.length === 0 && this.endOfStream) {
          throw new EndOfFileStream_1.EndOfStreamError();
        }
        let remaining = length;
        let bytesRead = 0;
        while (this.peekQueue.length > 0 && remaining > 0) {
          const peekData = this.peekQueue.pop();
          if (!peekData)
            throw new Error("peekData should be defined");
          const lenCopy = Math.min(peekData.length, remaining);
          buffer.set(peekData.subarray(0, lenCopy), offset + bytesRead);
          bytesRead += lenCopy;
          remaining -= lenCopy;
          if (lenCopy < peekData.length) {
            this.peekQueue.push(peekData.subarray(lenCopy));
          }
        }
        while (remaining > 0 && !this.endOfStream) {
          const reqLen = Math.min(remaining, maxStreamReadSize);
          const chunkLen = await this.readFromStream(buffer, offset + bytesRead, reqLen);
          bytesRead += chunkLen;
          if (chunkLen < reqLen)
            break;
          remaining -= chunkLen;
        }
        return bytesRead;
      }
      /**
       * Read chunk from stream
       * @param buffer Target Uint8Array (or Buffer) to store data read from stream in
       * @param offset Offset target
       * @param length Number of bytes to read
       * @returns Number of bytes read
       */
      async readFromStream(buffer, offset, length) {
        const readBuffer = this.s.read(length);
        if (readBuffer) {
          buffer.set(readBuffer, offset);
          return readBuffer.length;
        } else {
          const request = {
            buffer,
            offset,
            length,
            deferred: new Deferred_1.Deferred()
          };
          this.deferred = request.deferred;
          this.s.once("readable", () => {
            this.readDeferred(request);
          });
          return request.deferred.promise;
        }
      }
      /**
       * Process deferred read request
       * @param request Deferred read request
       */
      readDeferred(request) {
        const readBuffer = this.s.read(request.length);
        if (readBuffer) {
          request.buffer.set(readBuffer, request.offset);
          request.deferred.resolve(readBuffer.length);
          this.deferred = null;
        } else {
          this.s.once("readable", () => {
            this.readDeferred(request);
          });
        }
      }
      reject(err) {
        this.endOfStream = true;
        if (this.deferred) {
          this.deferred.reject(err);
          this.deferred = null;
        }
      }
    };
    exports2.StreamReader = StreamReader;
  }
});

// node_modules/peek-readable/lib/index.js
var require_lib2 = __commonJS({
  "node_modules/peek-readable/lib/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.StreamReader = exports2.EndOfStreamError = void 0;
    var EndOfFileStream_1 = require_EndOfFileStream();
    Object.defineProperty(exports2, "EndOfStreamError", { enumerable: true, get: function() {
      return EndOfFileStream_1.EndOfStreamError;
    } });
    var StreamReader_1 = require_StreamReader();
    Object.defineProperty(exports2, "StreamReader", { enumerable: true, get: function() {
      return StreamReader_1.StreamReader;
    } });
  }
});

// node_modules/strtok3/lib/AbstractTokenizer.js
var require_AbstractTokenizer = __commonJS({
  "node_modules/strtok3/lib/AbstractTokenizer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AbstractTokenizer = void 0;
    var peek_readable_1 = require_lib2();
    var AbstractTokenizer = class {
      constructor(fileInfo) {
        this.position = 0;
        this.numBuffer = new Uint8Array(8);
        this.fileInfo = fileInfo ? fileInfo : {};
      }
      /**
       * Read a token from the tokenizer-stream
       * @param token - The token to read
       * @param position - If provided, the desired position in the tokenizer-stream
       * @returns Promise with token data
       */
      async readToken(token, position = this.position) {
        const uint8Array = Buffer.alloc(token.len);
        const len = await this.readBuffer(uint8Array, { position });
        if (len < token.len)
          throw new peek_readable_1.EndOfStreamError();
        return token.get(uint8Array, 0);
      }
      /**
       * Peek a token from the tokenizer-stream.
       * @param token - Token to peek from the tokenizer-stream.
       * @param position - Offset where to begin reading within the file. If position is null, data will be read from the current file position.
       * @returns Promise with token data
       */
      async peekToken(token, position = this.position) {
        const uint8Array = Buffer.alloc(token.len);
        const len = await this.peekBuffer(uint8Array, { position });
        if (len < token.len)
          throw new peek_readable_1.EndOfStreamError();
        return token.get(uint8Array, 0);
      }
      /**
       * Read a numeric token from the stream
       * @param token - Numeric token
       * @returns Promise with number
       */
      async readNumber(token) {
        const len = await this.readBuffer(this.numBuffer, { length: token.len });
        if (len < token.len)
          throw new peek_readable_1.EndOfStreamError();
        return token.get(this.numBuffer, 0);
      }
      /**
       * Read a numeric token from the stream
       * @param token - Numeric token
       * @returns Promise with number
       */
      async peekNumber(token) {
        const len = await this.peekBuffer(this.numBuffer, { length: token.len });
        if (len < token.len)
          throw new peek_readable_1.EndOfStreamError();
        return token.get(this.numBuffer, 0);
      }
      /**
       * Ignore number of bytes, advances the pointer in under tokenizer-stream.
       * @param length - Number of bytes to ignore
       * @return resolves the number of bytes ignored, equals length if this available, otherwise the number of bytes available
       */
      async ignore(length) {
        if (this.fileInfo.size !== void 0) {
          const bytesLeft = this.fileInfo.size - this.position;
          if (length > bytesLeft) {
            this.position += bytesLeft;
            return bytesLeft;
          }
        }
        this.position += length;
        return length;
      }
      async close() {
      }
      normalizeOptions(uint8Array, options) {
        if (options && options.position !== void 0 && options.position < this.position) {
          throw new Error("`options.position` must be equal or greater than `tokenizer.position`");
        }
        if (options) {
          return {
            mayBeLess: options.mayBeLess === true,
            offset: options.offset ? options.offset : 0,
            length: options.length ? options.length : uint8Array.length - (options.offset ? options.offset : 0),
            position: options.position ? options.position : this.position
          };
        }
        return {
          mayBeLess: false,
          offset: 0,
          length: uint8Array.length,
          position: this.position
        };
      }
    };
    exports2.AbstractTokenizer = AbstractTokenizer;
  }
});

// node_modules/strtok3/lib/ReadStreamTokenizer.js
var require_ReadStreamTokenizer = __commonJS({
  "node_modules/strtok3/lib/ReadStreamTokenizer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.ReadStreamTokenizer = void 0;
    var AbstractTokenizer_1 = require_AbstractTokenizer();
    var peek_readable_1 = require_lib2();
    var maxBufferSize = 256e3;
    var ReadStreamTokenizer = class extends AbstractTokenizer_1.AbstractTokenizer {
      constructor(stream2, fileInfo) {
        super(fileInfo);
        this.streamReader = new peek_readable_1.StreamReader(stream2);
      }
      /**
       * Get file information, an HTTP-client may implement this doing a HEAD request
       * @return Promise with file information
       */
      async getFileInfo() {
        return this.fileInfo;
      }
      /**
       * Read buffer from tokenizer
       * @param uint8Array - Target Uint8Array to fill with data read from the tokenizer-stream
       * @param options - Read behaviour options
       * @returns Promise with number of bytes read
       */
      async readBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        const skipBytes = normOptions.position - this.position;
        if (skipBytes > 0) {
          await this.ignore(skipBytes);
          return this.readBuffer(uint8Array, options);
        } else if (skipBytes < 0) {
          throw new Error("`options.position` must be equal or greater than `tokenizer.position`");
        }
        if (normOptions.length === 0) {
          return 0;
        }
        const bytesRead = await this.streamReader.read(uint8Array, normOptions.offset, normOptions.length);
        this.position += bytesRead;
        if ((!options || !options.mayBeLess) && bytesRead < normOptions.length) {
          throw new peek_readable_1.EndOfStreamError();
        }
        return bytesRead;
      }
      /**
       * Peek (read ahead) buffer from tokenizer
       * @param uint8Array - Uint8Array (or Buffer) to write data to
       * @param options - Read behaviour options
       * @returns Promise with number of bytes peeked
       */
      async peekBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        let bytesRead = 0;
        if (normOptions.position) {
          const skipBytes = normOptions.position - this.position;
          if (skipBytes > 0) {
            const skipBuffer = new Uint8Array(normOptions.length + skipBytes);
            bytesRead = await this.peekBuffer(skipBuffer, { mayBeLess: normOptions.mayBeLess });
            uint8Array.set(skipBuffer.subarray(skipBytes), normOptions.offset);
            return bytesRead - skipBytes;
          } else if (skipBytes < 0) {
            throw new Error("Cannot peek from a negative offset in a stream");
          }
        }
        if (normOptions.length > 0) {
          try {
            bytesRead = await this.streamReader.peek(uint8Array, normOptions.offset, normOptions.length);
          } catch (err) {
            if (options && options.mayBeLess && err instanceof peek_readable_1.EndOfStreamError) {
              return 0;
            }
            throw err;
          }
          if (!normOptions.mayBeLess && bytesRead < normOptions.length) {
            throw new peek_readable_1.EndOfStreamError();
          }
        }
        return bytesRead;
      }
      async ignore(length) {
        const bufSize = Math.min(maxBufferSize, length);
        const buf = new Uint8Array(bufSize);
        let totBytesRead = 0;
        while (totBytesRead < length) {
          const remaining = length - totBytesRead;
          const bytesRead = await this.readBuffer(buf, { length: Math.min(bufSize, remaining) });
          if (bytesRead < 0) {
            return bytesRead;
          }
          totBytesRead += bytesRead;
        }
        return totBytesRead;
      }
    };
    exports2.ReadStreamTokenizer = ReadStreamTokenizer;
  }
});

// node_modules/strtok3/lib/BufferTokenizer.js
var require_BufferTokenizer = __commonJS({
  "node_modules/strtok3/lib/BufferTokenizer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.BufferTokenizer = void 0;
    var peek_readable_1 = require_lib2();
    var AbstractTokenizer_1 = require_AbstractTokenizer();
    var BufferTokenizer = class extends AbstractTokenizer_1.AbstractTokenizer {
      /**
       * Construct BufferTokenizer
       * @param uint8Array - Uint8Array to tokenize
       * @param fileInfo - Pass additional file information to the tokenizer
       */
      constructor(uint8Array, fileInfo) {
        super(fileInfo);
        this.uint8Array = uint8Array;
        this.fileInfo.size = this.fileInfo.size ? this.fileInfo.size : uint8Array.length;
      }
      /**
       * Read buffer from tokenizer
       * @param uint8Array - Uint8Array to tokenize
       * @param options - Read behaviour options
       * @returns {Promise<number>}
       */
      async readBuffer(uint8Array, options) {
        if (options && options.position) {
          if (options.position < this.position) {
            throw new Error("`options.position` must be equal or greater than `tokenizer.position`");
          }
          this.position = options.position;
        }
        const bytesRead = await this.peekBuffer(uint8Array, options);
        this.position += bytesRead;
        return bytesRead;
      }
      /**
       * Peek (read ahead) buffer from tokenizer
       * @param uint8Array
       * @param options - Read behaviour options
       * @returns {Promise<number>}
       */
      async peekBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        const bytes2read = Math.min(this.uint8Array.length - normOptions.position, normOptions.length);
        if (!normOptions.mayBeLess && bytes2read < normOptions.length) {
          throw new peek_readable_1.EndOfStreamError();
        } else {
          uint8Array.set(this.uint8Array.subarray(normOptions.position, normOptions.position + bytes2read), normOptions.offset);
          return bytes2read;
        }
      }
      async close() {
      }
    };
    exports2.BufferTokenizer = BufferTokenizer;
  }
});

// node_modules/strtok3/lib/core.js
var require_core = __commonJS({
  "node_modules/strtok3/lib/core.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.fromBuffer = exports2.fromStream = exports2.EndOfStreamError = void 0;
    var ReadStreamTokenizer_1 = require_ReadStreamTokenizer();
    var BufferTokenizer_1 = require_BufferTokenizer();
    var peek_readable_1 = require_lib2();
    Object.defineProperty(exports2, "EndOfStreamError", { enumerable: true, get: function() {
      return peek_readable_1.EndOfStreamError;
    } });
    function fromStream2(stream2, fileInfo) {
      fileInfo = fileInfo ? fileInfo : {};
      return new ReadStreamTokenizer_1.ReadStreamTokenizer(stream2, fileInfo);
    }
    exports2.fromStream = fromStream2;
    function fromBuffer2(uint8Array, fileInfo) {
      return new BufferTokenizer_1.BufferTokenizer(uint8Array, fileInfo);
    }
    exports2.fromBuffer = fromBuffer2;
  }
});

// node_modules/strtok3/lib/FileTokenizer.js
var require_FileTokenizer = __commonJS({
  "node_modules/strtok3/lib/FileTokenizer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.fromFile = exports2.FileTokenizer = void 0;
    var AbstractTokenizer_1 = require_AbstractTokenizer();
    var peek_readable_1 = require_lib2();
    var fs15 = require_FsPromise();
    var FileTokenizer = class extends AbstractTokenizer_1.AbstractTokenizer {
      constructor(fd, fileInfo) {
        super(fileInfo);
        this.fd = fd;
      }
      /**
       * Read buffer from file
       * @param uint8Array - Uint8Array to write result to
       * @param options - Read behaviour options
       * @returns Promise number of bytes read
       */
      async readBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        this.position = normOptions.position;
        const res = await fs15.read(this.fd, uint8Array, normOptions.offset, normOptions.length, normOptions.position);
        this.position += res.bytesRead;
        if (res.bytesRead < normOptions.length && (!options || !options.mayBeLess)) {
          throw new peek_readable_1.EndOfStreamError();
        }
        return res.bytesRead;
      }
      /**
       * Peek buffer from file
       * @param uint8Array - Uint8Array (or Buffer) to write data to
       * @param options - Read behaviour options
       * @returns Promise number of bytes read
       */
      async peekBuffer(uint8Array, options) {
        const normOptions = this.normalizeOptions(uint8Array, options);
        const res = await fs15.read(this.fd, uint8Array, normOptions.offset, normOptions.length, normOptions.position);
        if (!normOptions.mayBeLess && res.bytesRead < normOptions.length) {
          throw new peek_readable_1.EndOfStreamError();
        }
        return res.bytesRead;
      }
      async close() {
        return fs15.close(this.fd);
      }
    };
    exports2.FileTokenizer = FileTokenizer;
    async function fromFile3(sourceFilePath) {
      const stat = await fs15.stat(sourceFilePath);
      if (!stat.isFile) {
        throw new Error(`File not a file: ${sourceFilePath}`);
      }
      const fd = await fs15.open(sourceFilePath, "r");
      return new FileTokenizer(fd, { path: sourceFilePath, size: stat.size });
    }
    exports2.fromFile = fromFile3;
  }
});

// node_modules/strtok3/lib/index.js
var require_lib3 = __commonJS({
  "node_modules/strtok3/lib/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.fromStream = exports2.fromBuffer = exports2.EndOfStreamError = exports2.fromFile = void 0;
    var fs15 = require_FsPromise();
    var core = require_core();
    var FileTokenizer_1 = require_FileTokenizer();
    Object.defineProperty(exports2, "fromFile", { enumerable: true, get: function() {
      return FileTokenizer_1.fromFile;
    } });
    var core_1 = require_core();
    Object.defineProperty(exports2, "EndOfStreamError", { enumerable: true, get: function() {
      return core_1.EndOfStreamError;
    } });
    Object.defineProperty(exports2, "fromBuffer", { enumerable: true, get: function() {
      return core_1.fromBuffer;
    } });
    async function fromStream2(stream2, fileInfo) {
      fileInfo = fileInfo ? fileInfo : {};
      if (stream2.path) {
        const stat = await fs15.stat(stream2.path);
        fileInfo.path = stream2.path;
        fileInfo.size = stat.size;
      }
      return core.fromStream(stream2, fileInfo);
    }
    exports2.fromStream = fromStream2;
  }
});

// node_modules/ieee754/index.js
var require_ieee754 = __commonJS({
  "node_modules/ieee754/index.js"(exports2) {
    exports2.read = function(buffer, offset, isLE, mLen, nBytes) {
      var e, m;
      var eLen = nBytes * 8 - mLen - 1;
      var eMax = (1 << eLen) - 1;
      var eBias = eMax >> 1;
      var nBits = -7;
      var i = isLE ? nBytes - 1 : 0;
      var d = isLE ? -1 : 1;
      var s = buffer[offset + i];
      i += d;
      e = s & (1 << -nBits) - 1;
      s >>= -nBits;
      nBits += eLen;
      for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
      }
      m = e & (1 << -nBits) - 1;
      e >>= -nBits;
      nBits += mLen;
      for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
      }
      if (e === 0) {
        e = 1 - eBias;
      } else if (e === eMax) {
        return m ? NaN : (s ? -1 : 1) * Infinity;
      } else {
        m = m + Math.pow(2, mLen);
        e = e - eBias;
      }
      return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
    };
    exports2.write = function(buffer, value, offset, isLE, mLen, nBytes) {
      var e, m, c;
      var eLen = nBytes * 8 - mLen - 1;
      var eMax = (1 << eLen) - 1;
      var eBias = eMax >> 1;
      var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
      var i = isLE ? 0 : nBytes - 1;
      var d = isLE ? 1 : -1;
      var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
      value = Math.abs(value);
      if (isNaN(value) || value === Infinity) {
        m = isNaN(value) ? 1 : 0;
        e = eMax;
      } else {
        e = Math.floor(Math.log(value) / Math.LN2);
        if (value * (c = Math.pow(2, -e)) < 1) {
          e--;
          c *= 2;
        }
        if (e + eBias >= 1) {
          value += rt / c;
        } else {
          value += rt * Math.pow(2, 1 - eBias);
        }
        if (value * c >= 2) {
          e++;
          c /= 2;
        }
        if (e + eBias >= eMax) {
          m = 0;
          e = eMax;
        } else if (e + eBias >= 1) {
          m = (value * c - 1) * Math.pow(2, mLen);
          e = e + eBias;
        } else {
          m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
          e = 0;
        }
      }
      for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
      }
      e = e << mLen | m;
      eLen += mLen;
      for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
      }
      buffer[offset + i - d] |= s * 128;
    };
  }
});

// node_modules/token-types/lib/index.js
var require_lib4 = __commonJS({
  "node_modules/token-types/lib/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AnsiStringType = exports2.StringType = exports2.BufferType = exports2.Uint8ArrayType = exports2.IgnoreType = exports2.Float80_LE = exports2.Float80_BE = exports2.Float64_LE = exports2.Float64_BE = exports2.Float32_LE = exports2.Float32_BE = exports2.Float16_LE = exports2.Float16_BE = exports2.INT64_BE = exports2.UINT64_BE = exports2.INT64_LE = exports2.UINT64_LE = exports2.INT32_LE = exports2.INT32_BE = exports2.INT24_BE = exports2.INT24_LE = exports2.INT16_LE = exports2.INT16_BE = exports2.INT8 = exports2.UINT32_BE = exports2.UINT32_LE = exports2.UINT24_BE = exports2.UINT24_LE = exports2.UINT16_BE = exports2.UINT16_LE = exports2.UINT8 = void 0;
    var ieee754 = require_ieee754();
    function dv(array) {
      return new DataView(array.buffer, array.byteOffset);
    }
    exports2.UINT8 = {
      len: 1,
      get(array, offset) {
        return dv(array).getUint8(offset);
      },
      put(array, offset, value) {
        dv(array).setUint8(offset, value);
        return offset + 1;
      }
    };
    exports2.UINT16_LE = {
      len: 2,
      get(array, offset) {
        return dv(array).getUint16(offset, true);
      },
      put(array, offset, value) {
        dv(array).setUint16(offset, value, true);
        return offset + 2;
      }
    };
    exports2.UINT16_BE = {
      len: 2,
      get(array, offset) {
        return dv(array).getUint16(offset);
      },
      put(array, offset, value) {
        dv(array).setUint16(offset, value);
        return offset + 2;
      }
    };
    exports2.UINT24_LE = {
      len: 3,
      get(array, offset) {
        const dataView = dv(array);
        return dataView.getUint8(offset) + (dataView.getUint16(offset + 1, true) << 8);
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint8(offset, value & 255);
        dataView.setUint16(offset + 1, value >> 8, true);
        return offset + 3;
      }
    };
    exports2.UINT24_BE = {
      len: 3,
      get(array, offset) {
        const dataView = dv(array);
        return (dataView.getUint16(offset) << 8) + dataView.getUint8(offset + 2);
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint16(offset, value >> 8);
        dataView.setUint8(offset + 2, value & 255);
        return offset + 3;
      }
    };
    exports2.UINT32_LE = {
      len: 4,
      get(array, offset) {
        return dv(array).getUint32(offset, true);
      },
      put(array, offset, value) {
        dv(array).setUint32(offset, value, true);
        return offset + 4;
      }
    };
    exports2.UINT32_BE = {
      len: 4,
      get(array, offset) {
        return dv(array).getUint32(offset);
      },
      put(array, offset, value) {
        dv(array).setUint32(offset, value);
        return offset + 4;
      }
    };
    exports2.INT8 = {
      len: 1,
      get(array, offset) {
        return dv(array).getInt8(offset);
      },
      put(array, offset, value) {
        dv(array).setInt8(offset, value);
        return offset + 1;
      }
    };
    exports2.INT16_BE = {
      len: 2,
      get(array, offset) {
        return dv(array).getInt16(offset);
      },
      put(array, offset, value) {
        dv(array).setInt16(offset, value);
        return offset + 2;
      }
    };
    exports2.INT16_LE = {
      len: 2,
      get(array, offset) {
        return dv(array).getInt16(offset, true);
      },
      put(array, offset, value) {
        dv(array).setInt16(offset, value, true);
        return offset + 2;
      }
    };
    exports2.INT24_LE = {
      len: 3,
      get(array, offset) {
        const unsigned = exports2.UINT24_LE.get(array, offset);
        return unsigned > 8388607 ? unsigned - 16777216 : unsigned;
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint8(offset, value & 255);
        dataView.setUint16(offset + 1, value >> 8, true);
        return offset + 3;
      }
    };
    exports2.INT24_BE = {
      len: 3,
      get(array, offset) {
        const unsigned = exports2.UINT24_BE.get(array, offset);
        return unsigned > 8388607 ? unsigned - 16777216 : unsigned;
      },
      put(array, offset, value) {
        const dataView = dv(array);
        dataView.setUint16(offset, value >> 8);
        dataView.setUint8(offset + 2, value & 255);
        return offset + 3;
      }
    };
    exports2.INT32_BE = {
      len: 4,
      get(array, offset) {
        return dv(array).getInt32(offset);
      },
      put(array, offset, value) {
        dv(array).setInt32(offset, value);
        return offset + 4;
      }
    };
    exports2.INT32_LE = {
      len: 4,
      get(array, offset) {
        return dv(array).getInt32(offset, true);
      },
      put(array, offset, value) {
        dv(array).setInt32(offset, value, true);
        return offset + 4;
      }
    };
    exports2.UINT64_LE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigUint64(offset, true);
      },
      put(array, offset, value) {
        dv(array).setBigUint64(offset, value, true);
        return offset + 8;
      }
    };
    exports2.INT64_LE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigInt64(offset, true);
      },
      put(array, offset, value) {
        dv(array).setBigInt64(offset, value, true);
        return offset + 8;
      }
    };
    exports2.UINT64_BE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigUint64(offset);
      },
      put(array, offset, value) {
        dv(array).setBigUint64(offset, value);
        return offset + 8;
      }
    };
    exports2.INT64_BE = {
      len: 8,
      get(array, offset) {
        return dv(array).getBigInt64(offset);
      },
      put(array, offset, value) {
        dv(array).setBigInt64(offset, value);
        return offset + 8;
      }
    };
    exports2.Float16_BE = {
      len: 2,
      get(dataView, offset) {
        return ieee754.read(dataView, offset, false, 10, this.len);
      },
      put(dataView, offset, value) {
        ieee754.write(dataView, value, offset, false, 10, this.len);
        return offset + this.len;
      }
    };
    exports2.Float16_LE = {
      len: 2,
      get(array, offset) {
        return ieee754.read(array, offset, true, 10, this.len);
      },
      put(array, offset, value) {
        ieee754.write(array, value, offset, true, 10, this.len);
        return offset + this.len;
      }
    };
    exports2.Float32_BE = {
      len: 4,
      get(array, offset) {
        return dv(array).getFloat32(offset);
      },
      put(array, offset, value) {
        dv(array).setFloat32(offset, value);
        return offset + 4;
      }
    };
    exports2.Float32_LE = {
      len: 4,
      get(array, offset) {
        return dv(array).getFloat32(offset, true);
      },
      put(array, offset, value) {
        dv(array).setFloat32(offset, value, true);
        return offset + 4;
      }
    };
    exports2.Float64_BE = {
      len: 8,
      get(array, offset) {
        return dv(array).getFloat64(offset);
      },
      put(array, offset, value) {
        dv(array).setFloat64(offset, value);
        return offset + 8;
      }
    };
    exports2.Float64_LE = {
      len: 8,
      get(array, offset) {
        return dv(array).getFloat64(offset, true);
      },
      put(array, offset, value) {
        dv(array).setFloat64(offset, value, true);
        return offset + 8;
      }
    };
    exports2.Float80_BE = {
      len: 10,
      get(array, offset) {
        return ieee754.read(array, offset, false, 63, this.len);
      },
      put(array, offset, value) {
        ieee754.write(array, value, offset, false, 63, this.len);
        return offset + this.len;
      }
    };
    exports2.Float80_LE = {
      len: 10,
      get(array, offset) {
        return ieee754.read(array, offset, true, 63, this.len);
      },
      put(array, offset, value) {
        ieee754.write(array, value, offset, true, 63, this.len);
        return offset + this.len;
      }
    };
    var IgnoreType = class {
      /**
       * @param len number of bytes to ignore
       */
      constructor(len) {
        this.len = len;
      }
      // ToDo: don't read, but skip data
      get(array, off) {
      }
    };
    exports2.IgnoreType = IgnoreType;
    var Uint8ArrayType = class {
      constructor(len) {
        this.len = len;
      }
      get(array, offset) {
        return array.subarray(offset, offset + this.len);
      }
    };
    exports2.Uint8ArrayType = Uint8ArrayType;
    var BufferType = class {
      constructor(len) {
        this.len = len;
      }
      get(uint8Array, off) {
        return Buffer.from(uint8Array.subarray(off, off + this.len));
      }
    };
    exports2.BufferType = BufferType;
    var StringType = class {
      constructor(len, encoding) {
        this.len = len;
        this.encoding = encoding;
      }
      get(uint8Array, offset) {
        return Buffer.from(uint8Array).toString(this.encoding, offset, offset + this.len);
      }
    };
    exports2.StringType = StringType;
    var AnsiStringType = class _AnsiStringType {
      constructor(len) {
        this.len = len;
      }
      static decode(buffer, offset, until) {
        let str = "";
        for (let i = offset; i < until; ++i) {
          str += _AnsiStringType.codePointToString(_AnsiStringType.singleByteDecoder(buffer[i]));
        }
        return str;
      }
      static inRange(a, min, max) {
        return min <= a && a <= max;
      }
      static codePointToString(cp) {
        if (cp <= 65535) {
          return String.fromCharCode(cp);
        } else {
          cp -= 65536;
          return String.fromCharCode((cp >> 10) + 55296, (cp & 1023) + 56320);
        }
      }
      static singleByteDecoder(bite) {
        if (_AnsiStringType.inRange(bite, 0, 127)) {
          return bite;
        }
        const codePoint = _AnsiStringType.windows1252[bite - 128];
        if (codePoint === null) {
          throw Error("invaliding encoding");
        }
        return codePoint;
      }
      get(buffer, offset = 0) {
        return _AnsiStringType.decode(buffer, offset, offset + this.len);
      }
    };
    exports2.AnsiStringType = AnsiStringType;
    AnsiStringType.windows1252 = [
      8364,
      129,
      8218,
      402,
      8222,
      8230,
      8224,
      8225,
      710,
      8240,
      352,
      8249,
      338,
      141,
      381,
      143,
      144,
      8216,
      8217,
      8220,
      8221,
      8226,
      8211,
      8212,
      732,
      8482,
      353,
      8250,
      339,
      157,
      382,
      376,
      160,
      161,
      162,
      163,
      164,
      165,
      166,
      167,
      168,
      169,
      170,
      171,
      172,
      173,
      174,
      175,
      176,
      177,
      178,
      179,
      180,
      181,
      182,
      183,
      184,
      185,
      186,
      187,
      188,
      189,
      190,
      191,
      192,
      193,
      194,
      195,
      196,
      197,
      198,
      199,
      200,
      201,
      202,
      203,
      204,
      205,
      206,
      207,
      208,
      209,
      210,
      211,
      212,
      213,
      214,
      215,
      216,
      217,
      218,
      219,
      220,
      221,
      222,
      223,
      224,
      225,
      226,
      227,
      228,
      229,
      230,
      231,
      232,
      233,
      234,
      235,
      236,
      237,
      238,
      239,
      240,
      241,
      242,
      243,
      244,
      245,
      246,
      247,
      248,
      249,
      250,
      251,
      252,
      253,
      254,
      255
    ];
  }
});

// node_modules/file-type/util.js
var require_util = __commonJS({
  "node_modules/file-type/util.js"(exports2) {
    "use strict";
    exports2.stringToBytes = (string) => [...string].map((character) => character.charCodeAt(0));
    exports2.tarHeaderChecksumMatches = (buffer, offset = 0) => {
      const readSum = parseInt(buffer.toString("utf8", 148, 154).replace(/\0.*$/, "").trim(), 8);
      if (isNaN(readSum)) {
        return false;
      }
      let sum = 8 * 32;
      for (let i = offset; i < offset + 148; i++) {
        sum += buffer[i];
      }
      for (let i = offset + 156; i < offset + 512; i++) {
        sum += buffer[i];
      }
      return readSum === sum;
    };
    exports2.uint32SyncSafeToken = {
      get: (buffer, offset) => {
        return buffer[offset + 3] & 127 | buffer[offset + 2] << 7 | buffer[offset + 1] << 14 | buffer[offset] << 21;
      },
      len: 4
    };
  }
});

// node_modules/file-type/supported.js
var require_supported = __commonJS({
  "node_modules/file-type/supported.js"(exports2, module2) {
    "use strict";
    module2.exports = {
      extensions: [
        "jpg",
        "png",
        "apng",
        "gif",
        "webp",
        "flif",
        "xcf",
        "cr2",
        "cr3",
        "orf",
        "arw",
        "dng",
        "nef",
        "rw2",
        "raf",
        "tif",
        "bmp",
        "icns",
        "jxr",
        "psd",
        "indd",
        "zip",
        "tar",
        "rar",
        "gz",
        "bz2",
        "7z",
        "dmg",
        "mp4",
        "mid",
        "mkv",
        "webm",
        "mov",
        "avi",
        "mpg",
        "mp2",
        "mp3",
        "m4a",
        "oga",
        "ogg",
        "ogv",
        "opus",
        "flac",
        "wav",
        "spx",
        "amr",
        "pdf",
        "epub",
        "exe",
        "swf",
        "rtf",
        "wasm",
        "woff",
        "woff2",
        "eot",
        "ttf",
        "otf",
        "ico",
        "flv",
        "ps",
        "xz",
        "sqlite",
        "nes",
        "crx",
        "xpi",
        "cab",
        "deb",
        "ar",
        "rpm",
        "Z",
        "lz",
        "cfb",
        "mxf",
        "mts",
        "blend",
        "bpg",
        "docx",
        "pptx",
        "xlsx",
        "3gp",
        "3g2",
        "jp2",
        "jpm",
        "jpx",
        "mj2",
        "aif",
        "qcp",
        "odt",
        "ods",
        "odp",
        "xml",
        "mobi",
        "heic",
        "cur",
        "ktx",
        "ape",
        "wv",
        "dcm",
        "ics",
        "glb",
        "pcap",
        "dsf",
        "lnk",
        "alias",
        "voc",
        "ac3",
        "m4v",
        "m4p",
        "m4b",
        "f4v",
        "f4p",
        "f4b",
        "f4a",
        "mie",
        "asf",
        "ogm",
        "ogx",
        "mpc",
        "arrow",
        "shp",
        "aac",
        "mp1",
        "it",
        "s3m",
        "xm",
        "ai",
        "skp",
        "avif",
        "eps",
        "lzh",
        "pgp",
        "asar",
        "stl",
        "chm",
        "3mf",
        "zst",
        "jxl",
        "vcf"
      ],
      mimeTypes: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "image/flif",
        "image/x-xcf",
        "image/x-canon-cr2",
        "image/x-canon-cr3",
        "image/tiff",
        "image/bmp",
        "image/vnd.ms-photo",
        "image/vnd.adobe.photoshop",
        "application/x-indesign",
        "application/epub+zip",
        "application/x-xpinstall",
        "application/vnd.oasis.opendocument.text",
        "application/vnd.oasis.opendocument.spreadsheet",
        "application/vnd.oasis.opendocument.presentation",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/zip",
        "application/x-tar",
        "application/x-rar-compressed",
        "application/gzip",
        "application/x-bzip2",
        "application/x-7z-compressed",
        "application/x-apple-diskimage",
        "application/x-apache-arrow",
        "video/mp4",
        "audio/midi",
        "video/x-matroska",
        "video/webm",
        "video/quicktime",
        "video/vnd.avi",
        "audio/vnd.wave",
        "audio/qcelp",
        "audio/x-ms-asf",
        "video/x-ms-asf",
        "application/vnd.ms-asf",
        "video/mpeg",
        "video/3gpp",
        "audio/mpeg",
        "audio/mp4",
        // RFC 4337
        "audio/opus",
        "video/ogg",
        "audio/ogg",
        "application/ogg",
        "audio/x-flac",
        "audio/ape",
        "audio/wavpack",
        "audio/amr",
        "application/pdf",
        "application/x-msdownload",
        "application/x-shockwave-flash",
        "application/rtf",
        "application/wasm",
        "font/woff",
        "font/woff2",
        "application/vnd.ms-fontobject",
        "font/ttf",
        "font/otf",
        "image/x-icon",
        "video/x-flv",
        "application/postscript",
        "application/eps",
        "application/x-xz",
        "application/x-sqlite3",
        "application/x-nintendo-nes-rom",
        "application/x-google-chrome-extension",
        "application/vnd.ms-cab-compressed",
        "application/x-deb",
        "application/x-unix-archive",
        "application/x-rpm",
        "application/x-compress",
        "application/x-lzip",
        "application/x-cfb",
        "application/x-mie",
        "application/mxf",
        "video/mp2t",
        "application/x-blender",
        "image/bpg",
        "image/jp2",
        "image/jpx",
        "image/jpm",
        "image/mj2",
        "audio/aiff",
        "application/xml",
        "application/x-mobipocket-ebook",
        "image/heif",
        "image/heif-sequence",
        "image/heic",
        "image/heic-sequence",
        "image/icns",
        "image/ktx",
        "application/dicom",
        "audio/x-musepack",
        "text/calendar",
        "text/vcard",
        "model/gltf-binary",
        "application/vnd.tcpdump.pcap",
        "audio/x-dsf",
        // Non-standard
        "application/x.ms.shortcut",
        // Invented by us
        "application/x.apple.alias",
        // Invented by us
        "audio/x-voc",
        "audio/vnd.dolby.dd-raw",
        "audio/x-m4a",
        "image/apng",
        "image/x-olympus-orf",
        "image/x-sony-arw",
        "image/x-adobe-dng",
        "image/x-nikon-nef",
        "image/x-panasonic-rw2",
        "image/x-fujifilm-raf",
        "video/x-m4v",
        "video/3gpp2",
        "application/x-esri-shape",
        "audio/aac",
        "audio/x-it",
        "audio/x-s3m",
        "audio/x-xm",
        "video/MP1S",
        "video/MP2P",
        "application/vnd.sketchup.skp",
        "image/avif",
        "application/x-lzh-compressed",
        "application/pgp-encrypted",
        "application/x-asar",
        "model/stl",
        "application/vnd.ms-htmlhelp",
        "model/3mf",
        "image/jxl",
        "application/zstd"
      ]
    };
  }
});

// node_modules/file-type/core.js
var require_core2 = __commonJS({
  "node_modules/file-type/core.js"(exports, module) {
    "use strict";
    var Token = require_lib4();
    var strtok3 = require_core();
    var {
      stringToBytes,
      tarHeaderChecksumMatches,
      uint32SyncSafeToken
    } = require_util();
    var supported = require_supported();
    var minimumBytes = 4100;
    async function fromStream(stream2) {
      const tokenizer = await strtok3.fromStream(stream2);
      try {
        return await fromTokenizer(tokenizer);
      } finally {
        await tokenizer.close();
      }
    }
    async function fromBuffer(input) {
      if (!(input instanceof Uint8Array || input instanceof ArrayBuffer || Buffer.isBuffer(input))) {
        throw new TypeError(`Expected the \`input\` argument to be of type \`Uint8Array\` or \`Buffer\` or \`ArrayBuffer\`, got \`${typeof input}\``);
      }
      const buffer = input instanceof Buffer ? input : Buffer.from(input);
      if (!(buffer && buffer.length > 1)) {
        return;
      }
      const tokenizer = strtok3.fromBuffer(buffer);
      return fromTokenizer(tokenizer);
    }
    function _check(buffer, headers, options) {
      options = {
        offset: 0,
        ...options
      };
      for (const [index, header3] of headers.entries()) {
        if (options.mask) {
          if (header3 !== (options.mask[index] & buffer[index + options.offset])) {
            return false;
          }
        } else if (header3 !== buffer[index + options.offset]) {
          return false;
        }
      }
      return true;
    }
    async function fromTokenizer(tokenizer) {
      try {
        return _fromTokenizer(tokenizer);
      } catch (error) {
        if (!(error instanceof strtok3.EndOfStreamError)) {
          throw error;
        }
      }
    }
    async function _fromTokenizer(tokenizer) {
      let buffer = Buffer.alloc(minimumBytes);
      const bytesRead = 12;
      const check = (header3, options) => _check(buffer, header3, options);
      const checkString = (header3, options) => check(stringToBytes(header3), options);
      if (!tokenizer.fileInfo.size) {
        tokenizer.fileInfo.size = Number.MAX_SAFE_INTEGER;
      }
      await tokenizer.peekBuffer(buffer, { length: bytesRead, mayBeLess: true });
      if (check([66, 77])) {
        return {
          ext: "bmp",
          mime: "image/bmp"
        };
      }
      if (check([11, 119])) {
        return {
          ext: "ac3",
          mime: "audio/vnd.dolby.dd-raw"
        };
      }
      if (check([120, 1])) {
        return {
          ext: "dmg",
          mime: "application/x-apple-diskimage"
        };
      }
      if (check([77, 90])) {
        return {
          ext: "exe",
          mime: "application/x-msdownload"
        };
      }
      if (check([37, 33])) {
        await tokenizer.peekBuffer(buffer, { length: 24, mayBeLess: true });
        if (checkString("PS-Adobe-", { offset: 2 }) && checkString(" EPSF-", { offset: 14 })) {
          return {
            ext: "eps",
            mime: "application/eps"
          };
        }
        return {
          ext: "ps",
          mime: "application/postscript"
        };
      }
      if (check([31, 160]) || check([31, 157])) {
        return {
          ext: "Z",
          mime: "application/x-compress"
        };
      }
      if (check([255, 216, 255])) {
        return {
          ext: "jpg",
          mime: "image/jpeg"
        };
      }
      if (check([73, 73, 188])) {
        return {
          ext: "jxr",
          mime: "image/vnd.ms-photo"
        };
      }
      if (check([31, 139, 8])) {
        return {
          ext: "gz",
          mime: "application/gzip"
        };
      }
      if (check([66, 90, 104])) {
        return {
          ext: "bz2",
          mime: "application/x-bzip2"
        };
      }
      if (checkString("ID3")) {
        await tokenizer.ignore(6);
        const id3HeaderLen = await tokenizer.readToken(uint32SyncSafeToken);
        if (tokenizer.position + id3HeaderLen > tokenizer.fileInfo.size) {
          return {
            ext: "mp3",
            mime: "audio/mpeg"
          };
        }
        await tokenizer.ignore(id3HeaderLen);
        return fromTokenizer(tokenizer);
      }
      if (checkString("MP+")) {
        return {
          ext: "mpc",
          mime: "audio/x-musepack"
        };
      }
      if ((buffer[0] === 67 || buffer[0] === 70) && check([87, 83], { offset: 1 })) {
        return {
          ext: "swf",
          mime: "application/x-shockwave-flash"
        };
      }
      if (check([71, 73, 70])) {
        return {
          ext: "gif",
          mime: "image/gif"
        };
      }
      if (checkString("FLIF")) {
        return {
          ext: "flif",
          mime: "image/flif"
        };
      }
      if (checkString("8BPS")) {
        return {
          ext: "psd",
          mime: "image/vnd.adobe.photoshop"
        };
      }
      if (checkString("WEBP", { offset: 8 })) {
        return {
          ext: "webp",
          mime: "image/webp"
        };
      }
      if (checkString("MPCK")) {
        return {
          ext: "mpc",
          mime: "audio/x-musepack"
        };
      }
      if (checkString("FORM")) {
        return {
          ext: "aif",
          mime: "audio/aiff"
        };
      }
      if (checkString("icns", { offset: 0 })) {
        return {
          ext: "icns",
          mime: "image/icns"
        };
      }
      if (check([80, 75, 3, 4])) {
        try {
          while (tokenizer.position + 30 < tokenizer.fileInfo.size) {
            await tokenizer.readBuffer(buffer, { length: 30 });
            const zipHeader = {
              compressedSize: buffer.readUInt32LE(18),
              uncompressedSize: buffer.readUInt32LE(22),
              filenameLength: buffer.readUInt16LE(26),
              extraFieldLength: buffer.readUInt16LE(28)
            };
            zipHeader.filename = await tokenizer.readToken(new Token.StringType(zipHeader.filenameLength, "utf-8"));
            await tokenizer.ignore(zipHeader.extraFieldLength);
            if (zipHeader.filename === "META-INF/mozilla.rsa") {
              return {
                ext: "xpi",
                mime: "application/x-xpinstall"
              };
            }
            if (zipHeader.filename.endsWith(".rels") || zipHeader.filename.endsWith(".xml")) {
              const type = zipHeader.filename.split("/")[0];
              switch (type) {
                case "_rels":
                  break;
                case "word":
                  return {
                    ext: "docx",
                    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  };
                case "ppt":
                  return {
                    ext: "pptx",
                    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
                  };
                case "xl":
                  return {
                    ext: "xlsx",
                    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  };
                default:
                  break;
              }
            }
            if (zipHeader.filename.startsWith("xl/")) {
              return {
                ext: "xlsx",
                mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              };
            }
            if (zipHeader.filename.startsWith("3D/") && zipHeader.filename.endsWith(".model")) {
              return {
                ext: "3mf",
                mime: "model/3mf"
              };
            }
            if (zipHeader.filename === "mimetype" && zipHeader.compressedSize === zipHeader.uncompressedSize) {
              const mimeType = await tokenizer.readToken(new Token.StringType(zipHeader.compressedSize, "utf-8"));
              switch (mimeType) {
                case "application/epub+zip":
                  return {
                    ext: "epub",
                    mime: "application/epub+zip"
                  };
                case "application/vnd.oasis.opendocument.text":
                  return {
                    ext: "odt",
                    mime: "application/vnd.oasis.opendocument.text"
                  };
                case "application/vnd.oasis.opendocument.spreadsheet":
                  return {
                    ext: "ods",
                    mime: "application/vnd.oasis.opendocument.spreadsheet"
                  };
                case "application/vnd.oasis.opendocument.presentation":
                  return {
                    ext: "odp",
                    mime: "application/vnd.oasis.opendocument.presentation"
                  };
                default:
              }
            }
            if (zipHeader.compressedSize === 0) {
              let nextHeaderIndex = -1;
              while (nextHeaderIndex < 0 && tokenizer.position < tokenizer.fileInfo.size) {
                await tokenizer.peekBuffer(buffer, { mayBeLess: true });
                nextHeaderIndex = buffer.indexOf("504B0304", 0, "hex");
                await tokenizer.ignore(nextHeaderIndex >= 0 ? nextHeaderIndex : buffer.length);
              }
            } else {
              await tokenizer.ignore(zipHeader.compressedSize);
            }
          }
        } catch (error) {
          if (!(error instanceof strtok3.EndOfStreamError)) {
            throw error;
          }
        }
        return {
          ext: "zip",
          mime: "application/zip"
        };
      }
      if (checkString("OggS")) {
        await tokenizer.ignore(28);
        const type = Buffer.alloc(8);
        await tokenizer.readBuffer(type);
        if (_check(type, [79, 112, 117, 115, 72, 101, 97, 100])) {
          return {
            ext: "opus",
            mime: "audio/opus"
          };
        }
        if (_check(type, [128, 116, 104, 101, 111, 114, 97])) {
          return {
            ext: "ogv",
            mime: "video/ogg"
          };
        }
        if (_check(type, [1, 118, 105, 100, 101, 111, 0])) {
          return {
            ext: "ogm",
            mime: "video/ogg"
          };
        }
        if (_check(type, [127, 70, 76, 65, 67])) {
          return {
            ext: "oga",
            mime: "audio/ogg"
          };
        }
        if (_check(type, [83, 112, 101, 101, 120, 32, 32])) {
          return {
            ext: "spx",
            mime: "audio/ogg"
          };
        }
        if (_check(type, [1, 118, 111, 114, 98, 105, 115])) {
          return {
            ext: "ogg",
            mime: "audio/ogg"
          };
        }
        return {
          ext: "ogx",
          mime: "application/ogg"
        };
      }
      if (check([80, 75]) && (buffer[2] === 3 || buffer[2] === 5 || buffer[2] === 7) && (buffer[3] === 4 || buffer[3] === 6 || buffer[3] === 8)) {
        return {
          ext: "zip",
          mime: "application/zip"
        };
      }
      if (checkString("ftyp", { offset: 4 }) && (buffer[8] & 96) !== 0) {
        const brandMajor = buffer.toString("binary", 8, 12).replace("\0", " ").trim();
        switch (brandMajor) {
          case "avif":
            return { ext: "avif", mime: "image/avif" };
          case "mif1":
            return { ext: "heic", mime: "image/heif" };
          case "msf1":
            return { ext: "heic", mime: "image/heif-sequence" };
          case "heic":
          case "heix":
            return { ext: "heic", mime: "image/heic" };
          case "hevc":
          case "hevx":
            return { ext: "heic", mime: "image/heic-sequence" };
          case "qt":
            return { ext: "mov", mime: "video/quicktime" };
          case "M4V":
          case "M4VH":
          case "M4VP":
            return { ext: "m4v", mime: "video/x-m4v" };
          case "M4P":
            return { ext: "m4p", mime: "video/mp4" };
          case "M4B":
            return { ext: "m4b", mime: "audio/mp4" };
          case "M4A":
            return { ext: "m4a", mime: "audio/x-m4a" };
          case "F4V":
            return { ext: "f4v", mime: "video/mp4" };
          case "F4P":
            return { ext: "f4p", mime: "video/mp4" };
          case "F4A":
            return { ext: "f4a", mime: "audio/mp4" };
          case "F4B":
            return { ext: "f4b", mime: "audio/mp4" };
          case "crx":
            return { ext: "cr3", mime: "image/x-canon-cr3" };
          default:
            if (brandMajor.startsWith("3g")) {
              if (brandMajor.startsWith("3g2")) {
                return { ext: "3g2", mime: "video/3gpp2" };
              }
              return { ext: "3gp", mime: "video/3gpp" };
            }
            return { ext: "mp4", mime: "video/mp4" };
        }
      }
      if (checkString("MThd")) {
        return {
          ext: "mid",
          mime: "audio/midi"
        };
      }
      if (checkString("wOFF") && (check([0, 1, 0, 0], { offset: 4 }) || checkString("OTTO", { offset: 4 }))) {
        return {
          ext: "woff",
          mime: "font/woff"
        };
      }
      if (checkString("wOF2") && (check([0, 1, 0, 0], { offset: 4 }) || checkString("OTTO", { offset: 4 }))) {
        return {
          ext: "woff2",
          mime: "font/woff2"
        };
      }
      if (check([212, 195, 178, 161]) || check([161, 178, 195, 212])) {
        return {
          ext: "pcap",
          mime: "application/vnd.tcpdump.pcap"
        };
      }
      if (checkString("DSD ")) {
        return {
          ext: "dsf",
          mime: "audio/x-dsf"
          // Non-standard
        };
      }
      if (checkString("LZIP")) {
        return {
          ext: "lz",
          mime: "application/x-lzip"
        };
      }
      if (checkString("fLaC")) {
        return {
          ext: "flac",
          mime: "audio/x-flac"
        };
      }
      if (check([66, 80, 71, 251])) {
        return {
          ext: "bpg",
          mime: "image/bpg"
        };
      }
      if (checkString("wvpk")) {
        return {
          ext: "wv",
          mime: "audio/wavpack"
        };
      }
      if (checkString("%PDF")) {
        await tokenizer.ignore(1350);
        const maxBufferSize = 10 * 1024 * 1024;
        const buffer2 = Buffer.alloc(Math.min(maxBufferSize, tokenizer.fileInfo.size));
        await tokenizer.readBuffer(buffer2, { mayBeLess: true });
        if (buffer2.includes(Buffer.from("AIPrivateData"))) {
          return {
            ext: "ai",
            mime: "application/postscript"
          };
        }
        return {
          ext: "pdf",
          mime: "application/pdf"
        };
      }
      if (check([0, 97, 115, 109])) {
        return {
          ext: "wasm",
          mime: "application/wasm"
        };
      }
      if (check([73, 73, 42, 0])) {
        if (checkString("CR", { offset: 8 })) {
          return {
            ext: "cr2",
            mime: "image/x-canon-cr2"
          };
        }
        if (check([28, 0, 254, 0], { offset: 8 }) || check([31, 0, 11, 0], { offset: 8 })) {
          return {
            ext: "nef",
            mime: "image/x-nikon-nef"
          };
        }
        if (check([8, 0, 0, 0], { offset: 4 }) && (check([45, 0, 254, 0], { offset: 8 }) || check([39, 0, 254, 0], { offset: 8 }))) {
          return {
            ext: "dng",
            mime: "image/x-adobe-dng"
          };
        }
        buffer = Buffer.alloc(24);
        await tokenizer.peekBuffer(buffer);
        if ((check([16, 251, 134, 1], { offset: 4 }) || check([8, 0, 0, 0], { offset: 4 })) && // This pattern differentiates ARW from other TIFF-ish file types:
        check([0, 254, 0, 4, 0, 1, 0, 0, 0, 1, 0, 0, 0, 3, 1], { offset: 9 })) {
          return {
            ext: "arw",
            mime: "image/x-sony-arw"
          };
        }
        return {
          ext: "tif",
          mime: "image/tiff"
        };
      }
      if (check([77, 77, 0, 42])) {
        return {
          ext: "tif",
          mime: "image/tiff"
        };
      }
      if (checkString("MAC ")) {
        return {
          ext: "ape",
          mime: "audio/ape"
        };
      }
      if (check([26, 69, 223, 163])) {
        async function readField() {
          const msb = await tokenizer.peekNumber(Token.UINT8);
          let mask = 128;
          let ic2 = 0;
          while ((msb & mask) === 0 && mask !== 0) {
            ++ic2;
            mask >>= 1;
          }
          const id = Buffer.alloc(ic2 + 1);
          await tokenizer.readBuffer(id);
          return id;
        }
        async function readElement() {
          const id = await readField();
          const lenField = await readField();
          lenField[0] ^= 128 >> lenField.length - 1;
          const nrLen = Math.min(6, lenField.length);
          return {
            id: id.readUIntBE(0, id.length),
            len: lenField.readUIntBE(lenField.length - nrLen, nrLen)
          };
        }
        async function readChildren(level, children) {
          while (children > 0) {
            const e = await readElement();
            if (e.id === 17026) {
              return tokenizer.readToken(new Token.StringType(e.len, "utf-8"));
            }
            await tokenizer.ignore(e.len);
            --children;
          }
        }
        const re = await readElement();
        const docType = await readChildren(1, re.len);
        switch (docType) {
          case "webm":
            return {
              ext: "webm",
              mime: "video/webm"
            };
          case "matroska":
            return {
              ext: "mkv",
              mime: "video/x-matroska"
            };
          default:
            return;
        }
      }
      if (check([82, 73, 70, 70])) {
        if (check([65, 86, 73], { offset: 8 })) {
          return {
            ext: "avi",
            mime: "video/vnd.avi"
          };
        }
        if (check([87, 65, 86, 69], { offset: 8 })) {
          return {
            ext: "wav",
            mime: "audio/vnd.wave"
          };
        }
        if (check([81, 76, 67, 77], { offset: 8 })) {
          return {
            ext: "qcp",
            mime: "audio/qcelp"
          };
        }
      }
      if (checkString("SQLi")) {
        return {
          ext: "sqlite",
          mime: "application/x-sqlite3"
        };
      }
      if (check([78, 69, 83, 26])) {
        return {
          ext: "nes",
          mime: "application/x-nintendo-nes-rom"
        };
      }
      if (checkString("Cr24")) {
        return {
          ext: "crx",
          mime: "application/x-google-chrome-extension"
        };
      }
      if (checkString("MSCF") || checkString("ISc(")) {
        return {
          ext: "cab",
          mime: "application/vnd.ms-cab-compressed"
        };
      }
      if (check([237, 171, 238, 219])) {
        return {
          ext: "rpm",
          mime: "application/x-rpm"
        };
      }
      if (check([197, 208, 211, 198])) {
        return {
          ext: "eps",
          mime: "application/eps"
        };
      }
      if (check([40, 181, 47, 253])) {
        return {
          ext: "zst",
          mime: "application/zstd"
        };
      }
      if (check([79, 84, 84, 79, 0])) {
        return {
          ext: "otf",
          mime: "font/otf"
        };
      }
      if (checkString("#!AMR")) {
        return {
          ext: "amr",
          mime: "audio/amr"
        };
      }
      if (checkString("{\\rtf")) {
        return {
          ext: "rtf",
          mime: "application/rtf"
        };
      }
      if (check([70, 76, 86, 1])) {
        return {
          ext: "flv",
          mime: "video/x-flv"
        };
      }
      if (checkString("IMPM")) {
        return {
          ext: "it",
          mime: "audio/x-it"
        };
      }
      if (checkString("-lh0-", { offset: 2 }) || checkString("-lh1-", { offset: 2 }) || checkString("-lh2-", { offset: 2 }) || checkString("-lh3-", { offset: 2 }) || checkString("-lh4-", { offset: 2 }) || checkString("-lh5-", { offset: 2 }) || checkString("-lh6-", { offset: 2 }) || checkString("-lh7-", { offset: 2 }) || checkString("-lzs-", { offset: 2 }) || checkString("-lz4-", { offset: 2 }) || checkString("-lz5-", { offset: 2 }) || checkString("-lhd-", { offset: 2 })) {
        return {
          ext: "lzh",
          mime: "application/x-lzh-compressed"
        };
      }
      if (check([0, 0, 1, 186])) {
        if (check([33], { offset: 4, mask: [241] })) {
          return {
            ext: "mpg",
            // May also be .ps, .mpeg
            mime: "video/MP1S"
          };
        }
        if (check([68], { offset: 4, mask: [196] })) {
          return {
            ext: "mpg",
            // May also be .mpg, .m2p, .vob or .sub
            mime: "video/MP2P"
          };
        }
      }
      if (checkString("ITSF")) {
        return {
          ext: "chm",
          mime: "application/vnd.ms-htmlhelp"
        };
      }
      if (check([253, 55, 122, 88, 90, 0])) {
        return {
          ext: "xz",
          mime: "application/x-xz"
        };
      }
      if (checkString("<?xml ")) {
        return {
          ext: "xml",
          mime: "application/xml"
        };
      }
      if (check([55, 122, 188, 175, 39, 28])) {
        return {
          ext: "7z",
          mime: "application/x-7z-compressed"
        };
      }
      if (check([82, 97, 114, 33, 26, 7]) && (buffer[6] === 0 || buffer[6] === 1)) {
        return {
          ext: "rar",
          mime: "application/x-rar-compressed"
        };
      }
      if (checkString("solid ")) {
        return {
          ext: "stl",
          mime: "model/stl"
        };
      }
      if (checkString("BLENDER")) {
        return {
          ext: "blend",
          mime: "application/x-blender"
        };
      }
      if (checkString("!<arch>")) {
        await tokenizer.ignore(8);
        const str = await tokenizer.readToken(new Token.StringType(13, "ascii"));
        if (str === "debian-binary") {
          return {
            ext: "deb",
            mime: "application/x-deb"
          };
        }
        return {
          ext: "ar",
          mime: "application/x-unix-archive"
        };
      }
      if (check([137, 80, 78, 71, 13, 10, 26, 10])) {
        await tokenizer.ignore(8);
        async function readChunkHeader() {
          return {
            length: await tokenizer.readToken(Token.INT32_BE),
            type: await tokenizer.readToken(new Token.StringType(4, "binary"))
          };
        }
        do {
          const chunk = await readChunkHeader();
          if (chunk.length < 0) {
            return;
          }
          switch (chunk.type) {
            case "IDAT":
              return {
                ext: "png",
                mime: "image/png"
              };
            case "acTL":
              return {
                ext: "apng",
                mime: "image/apng"
              };
            default:
              await tokenizer.ignore(chunk.length + 4);
          }
        } while (tokenizer.position + 8 < tokenizer.fileInfo.size);
        return {
          ext: "png",
          mime: "image/png"
        };
      }
      if (check([65, 82, 82, 79, 87, 49, 0, 0])) {
        return {
          ext: "arrow",
          mime: "application/x-apache-arrow"
        };
      }
      if (check([103, 108, 84, 70, 2, 0, 0, 0])) {
        return {
          ext: "glb",
          mime: "model/gltf-binary"
        };
      }
      if (check([102, 114, 101, 101], { offset: 4 }) || // `free`
      check([109, 100, 97, 116], { offset: 4 }) || // `mdat` MJPEG
      check([109, 111, 111, 118], { offset: 4 }) || // `moov`
      check([119, 105, 100, 101], { offset: 4 })) {
        return {
          ext: "mov",
          mime: "video/quicktime"
        };
      }
      if (check([73, 73, 82, 79, 8, 0, 0, 0, 24])) {
        return {
          ext: "orf",
          mime: "image/x-olympus-orf"
        };
      }
      if (checkString("gimp xcf ")) {
        return {
          ext: "xcf",
          mime: "image/x-xcf"
        };
      }
      if (check([73, 73, 85, 0, 24, 0, 0, 0, 136, 231, 116, 216])) {
        return {
          ext: "rw2",
          mime: "image/x-panasonic-rw2"
        };
      }
      if (check([48, 38, 178, 117, 142, 102, 207, 17, 166, 217])) {
        async function readHeader() {
          const guid = Buffer.alloc(16);
          await tokenizer.readBuffer(guid);
          return {
            id: guid,
            size: Number(await tokenizer.readToken(Token.UINT64_LE))
          };
        }
        await tokenizer.ignore(30);
        while (tokenizer.position + 24 < tokenizer.fileInfo.size) {
          const header3 = await readHeader();
          let payload = header3.size - 24;
          if (_check(header3.id, [145, 7, 220, 183, 183, 169, 207, 17, 142, 230, 0, 192, 12, 32, 83, 101])) {
            const typeId = Buffer.alloc(16);
            payload -= await tokenizer.readBuffer(typeId);
            if (_check(typeId, [64, 158, 105, 248, 77, 91, 207, 17, 168, 253, 0, 128, 95, 92, 68, 43])) {
              return {
                ext: "asf",
                mime: "audio/x-ms-asf"
              };
            }
            if (_check(typeId, [192, 239, 25, 188, 77, 91, 207, 17, 168, 253, 0, 128, 95, 92, 68, 43])) {
              return {
                ext: "asf",
                mime: "video/x-ms-asf"
              };
            }
            break;
          }
          await tokenizer.ignore(payload);
        }
        return {
          ext: "asf",
          mime: "application/vnd.ms-asf"
        };
      }
      if (check([171, 75, 84, 88, 32, 49, 49, 187, 13, 10, 26, 10])) {
        return {
          ext: "ktx",
          mime: "image/ktx"
        };
      }
      if ((check([126, 16, 4]) || check([126, 24, 4])) && check([48, 77, 73, 69], { offset: 4 })) {
        return {
          ext: "mie",
          mime: "application/x-mie"
        };
      }
      if (check([39, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], { offset: 2 })) {
        return {
          ext: "shp",
          mime: "application/x-esri-shape"
        };
      }
      if (check([0, 0, 0, 12, 106, 80, 32, 32, 13, 10, 135, 10])) {
        await tokenizer.ignore(20);
        const type = await tokenizer.readToken(new Token.StringType(4, "ascii"));
        switch (type) {
          case "jp2 ":
            return {
              ext: "jp2",
              mime: "image/jp2"
            };
          case "jpx ":
            return {
              ext: "jpx",
              mime: "image/jpx"
            };
          case "jpm ":
            return {
              ext: "jpm",
              mime: "image/jpm"
            };
          case "mjp2":
            return {
              ext: "mj2",
              mime: "image/mj2"
            };
          default:
            return;
        }
      }
      if (check([255, 10]) || check([0, 0, 0, 12, 74, 88, 76, 32, 13, 10, 135, 10])) {
        return {
          ext: "jxl",
          mime: "image/jxl"
        };
      }
      if (check([0, 0, 1, 186]) || check([0, 0, 1, 179])) {
        return {
          ext: "mpg",
          mime: "video/mpeg"
        };
      }
      if (check([0, 1, 0, 0, 0])) {
        return {
          ext: "ttf",
          mime: "font/ttf"
        };
      }
      if (check([0, 0, 1, 0])) {
        return {
          ext: "ico",
          mime: "image/x-icon"
        };
      }
      if (check([0, 0, 2, 0])) {
        return {
          ext: "cur",
          mime: "image/x-icon"
        };
      }
      if (check([208, 207, 17, 224, 161, 177, 26, 225])) {
        return {
          ext: "cfb",
          mime: "application/x-cfb"
        };
      }
      await tokenizer.peekBuffer(buffer, { length: Math.min(256, tokenizer.fileInfo.size), mayBeLess: true });
      if (checkString("BEGIN:")) {
        if (checkString("VCARD", { offset: 6 })) {
          return {
            ext: "vcf",
            mime: "text/vcard"
          };
        }
        if (checkString("VCALENDAR", { offset: 6 })) {
          return {
            ext: "ics",
            mime: "text/calendar"
          };
        }
      }
      if (checkString("FUJIFILMCCD-RAW")) {
        return {
          ext: "raf",
          mime: "image/x-fujifilm-raf"
        };
      }
      if (checkString("Extended Module:")) {
        return {
          ext: "xm",
          mime: "audio/x-xm"
        };
      }
      if (checkString("Creative Voice File")) {
        return {
          ext: "voc",
          mime: "audio/x-voc"
        };
      }
      if (check([4, 0, 0, 0]) && buffer.length >= 16) {
        const jsonSize = buffer.readUInt32LE(12);
        if (jsonSize > 12 && buffer.length >= jsonSize + 16) {
          try {
            const header3 = buffer.slice(16, jsonSize + 16).toString();
            const json = JSON.parse(header3);
            if (json.files) {
              return {
                ext: "asar",
                mime: "application/x-asar"
              };
            }
          } catch (_) {
          }
        }
      }
      if (check([6, 14, 43, 52, 2, 5, 1, 1, 13, 1, 2, 1, 1, 2])) {
        return {
          ext: "mxf",
          mime: "application/mxf"
        };
      }
      if (checkString("SCRM", { offset: 44 })) {
        return {
          ext: "s3m",
          mime: "audio/x-s3m"
        };
      }
      if (check([71], { offset: 4 }) && (check([71], { offset: 192 }) || check([71], { offset: 196 }))) {
        return {
          ext: "mts",
          mime: "video/mp2t"
        };
      }
      if (check([66, 79, 79, 75, 77, 79, 66, 73], { offset: 60 })) {
        return {
          ext: "mobi",
          mime: "application/x-mobipocket-ebook"
        };
      }
      if (check([68, 73, 67, 77], { offset: 128 })) {
        return {
          ext: "dcm",
          mime: "application/dicom"
        };
      }
      if (check([76, 0, 0, 0, 1, 20, 2, 0, 0, 0, 0, 0, 192, 0, 0, 0, 0, 0, 0, 70])) {
        return {
          ext: "lnk",
          mime: "application/x.ms.shortcut"
          // Invented by us
        };
      }
      if (check([98, 111, 111, 107, 0, 0, 0, 0, 109, 97, 114, 107, 0, 0, 0, 0])) {
        return {
          ext: "alias",
          mime: "application/x.apple.alias"
          // Invented by us
        };
      }
      if (check([76, 80], { offset: 34 }) && (check([0, 0, 1], { offset: 8 }) || check([1, 0, 2], { offset: 8 }) || check([2, 0, 2], { offset: 8 }))) {
        return {
          ext: "eot",
          mime: "application/vnd.ms-fontobject"
        };
      }
      if (check([6, 6, 237, 245, 216, 29, 70, 229, 189, 49, 239, 231, 254, 116, 183, 29])) {
        return {
          ext: "indd",
          mime: "application/x-indesign"
        };
      }
      await tokenizer.peekBuffer(buffer, { length: Math.min(512, tokenizer.fileInfo.size), mayBeLess: true });
      if (tarHeaderChecksumMatches(buffer)) {
        return {
          ext: "tar",
          mime: "application/x-tar"
        };
      }
      if (check([255, 254, 255, 14, 83, 0, 107, 0, 101, 0, 116, 0, 99, 0, 104, 0, 85, 0, 112, 0, 32, 0, 77, 0, 111, 0, 100, 0, 101, 0, 108, 0])) {
        return {
          ext: "skp",
          mime: "application/vnd.sketchup.skp"
        };
      }
      if (checkString("-----BEGIN PGP MESSAGE-----")) {
        return {
          ext: "pgp",
          mime: "application/pgp-encrypted"
        };
      }
      if (buffer.length >= 2 && check([255, 224], { offset: 0, mask: [255, 224] })) {
        if (check([16], { offset: 1, mask: [22] })) {
          if (check([8], { offset: 1, mask: [8] })) {
            return {
              ext: "aac",
              mime: "audio/aac"
            };
          }
          return {
            ext: "aac",
            mime: "audio/aac"
          };
        }
        if (check([2], { offset: 1, mask: [6] })) {
          return {
            ext: "mp3",
            mime: "audio/mpeg"
          };
        }
        if (check([4], { offset: 1, mask: [6] })) {
          return {
            ext: "mp2",
            mime: "audio/mpeg"
          };
        }
        if (check([6], { offset: 1, mask: [6] })) {
          return {
            ext: "mp1",
            mime: "audio/mpeg"
          };
        }
      }
    }
    var stream = (readableStream) => new Promise((resolve, reject) => {
      const stream = eval("require")("stream");
      readableStream.on("error", reject);
      readableStream.once("readable", async () => {
        const pass = new stream.PassThrough();
        let outputStream;
        if (stream.pipeline) {
          outputStream = stream.pipeline(readableStream, pass, () => {
          });
        } else {
          outputStream = readableStream.pipe(pass);
        }
        const chunk = readableStream.read(minimumBytes) || readableStream.read() || Buffer.alloc(0);
        try {
          const fileType2 = await fromBuffer(chunk);
          pass.fileType = fileType2;
        } catch (error) {
          reject(error);
        }
        resolve(outputStream);
      });
    });
    var fileType = {
      fromStream,
      fromTokenizer,
      fromBuffer,
      stream
    };
    Object.defineProperty(fileType, "extensions", {
      get() {
        return new Set(supported.extensions);
      }
    });
    Object.defineProperty(fileType, "mimeTypes", {
      get() {
        return new Set(supported.mimeTypes);
      }
    });
    module.exports = fileType;
  }
});

// node_modules/file-type/index.js
var require_file_type = __commonJS({
  "node_modules/file-type/index.js"(exports2, module2) {
    "use strict";
    var strtok32 = require_lib3();
    var core = require_core2();
    async function fromFile3(path10) {
      const tokenizer = await strtok32.fromFile(path10);
      try {
        return await core.fromTokenizer(tokenizer);
      } finally {
        await tokenizer.close();
      }
    }
    var fileType2 = {
      fromFile: fromFile3
    };
    Object.assign(fileType2, core);
    Object.defineProperty(fileType2, "extensions", {
      get() {
        return core.extensions;
      }
    });
    Object.defineProperty(fileType2, "mimeTypes", {
      get() {
        return core.mimeTypes;
      }
    });
    module2.exports = fileType2;
  }
});

// node_modules/isexe/windows.js
var require_windows = __commonJS({
  "node_modules/isexe/windows.js"(exports2, module2) {
    module2.exports = isexe;
    isexe.sync = sync;
    var fs15 = require("fs");
    function checkPathExt(path10, options) {
      var pathext = options.pathExt !== void 0 ? options.pathExt : process.env.PATHEXT;
      if (!pathext) {
        return true;
      }
      pathext = pathext.split(";");
      if (pathext.indexOf("") !== -1) {
        return true;
      }
      for (var i = 0; i < pathext.length; i++) {
        var p = pathext[i].toLowerCase();
        if (p && path10.substr(-p.length).toLowerCase() === p) {
          return true;
        }
      }
      return false;
    }
    function checkStat(stat, path10, options) {
      if (!stat.isSymbolicLink() && !stat.isFile()) {
        return false;
      }
      return checkPathExt(path10, options);
    }
    function isexe(path10, options, cb) {
      fs15.stat(path10, function(er, stat) {
        cb(er, er ? false : checkStat(stat, path10, options));
      });
    }
    function sync(path10, options) {
      return checkStat(fs15.statSync(path10), path10, options);
    }
  }
});

// node_modules/isexe/mode.js
var require_mode = __commonJS({
  "node_modules/isexe/mode.js"(exports2, module2) {
    module2.exports = isexe;
    isexe.sync = sync;
    var fs15 = require("fs");
    function isexe(path10, options, cb) {
      fs15.stat(path10, function(er, stat) {
        cb(er, er ? false : checkStat(stat, options));
      });
    }
    function sync(path10, options) {
      return checkStat(fs15.statSync(path10), options);
    }
    function checkStat(stat, options) {
      return stat.isFile() && checkMode(stat, options);
    }
    function checkMode(stat, options) {
      var mod = stat.mode;
      var uid = stat.uid;
      var gid = stat.gid;
      var myUid = options.uid !== void 0 ? options.uid : process.getuid && process.getuid();
      var myGid = options.gid !== void 0 ? options.gid : process.getgid && process.getgid();
      var u = parseInt("100", 8);
      var g = parseInt("010", 8);
      var o = parseInt("001", 8);
      var ug = u | g;
      var ret2 = mod & o || mod & g && gid === myGid || mod & u && uid === myUid || mod & ug && myUid === 0;
      return ret2;
    }
  }
});

// node_modules/isexe/index.js
var require_isexe = __commonJS({
  "node_modules/isexe/index.js"(exports2, module2) {
    var fs15 = require("fs");
    var core;
    if (process.platform === "win32" || global.TESTING_WINDOWS) {
      core = require_windows();
    } else {
      core = require_mode();
    }
    module2.exports = isexe;
    isexe.sync = sync;
    function isexe(path10, options, cb) {
      if (typeof options === "function") {
        cb = options;
        options = {};
      }
      if (!cb) {
        if (typeof Promise !== "function") {
          throw new TypeError("callback not provided");
        }
        return new Promise(function(resolve2, reject2) {
          isexe(path10, options || {}, function(er, is) {
            if (er) {
              reject2(er);
            } else {
              resolve2(is);
            }
          });
        });
      }
      core(path10, options || {}, function(er, is) {
        if (er) {
          if (er.code === "EACCES" || options && options.ignoreErrors) {
            er = null;
            is = false;
          }
        }
        cb(er, is);
      });
    }
    function sync(path10, options) {
      try {
        return core.sync(path10, options || {});
      } catch (er) {
        if (options && options.ignoreErrors || er.code === "EACCES") {
          return false;
        } else {
          throw er;
        }
      }
    }
  }
});

// node_modules/which/which.js
var require_which = __commonJS({
  "node_modules/which/which.js"(exports2, module2) {
    module2.exports = which;
    which.sync = whichSync;
    var isWindows = process.platform === "win32" || process.env.OSTYPE === "cygwin" || process.env.OSTYPE === "msys";
    var path10 = require("path");
    var COLON = isWindows ? ";" : ":";
    var isexe = require_isexe();
    function getNotFoundError(cmd) {
      var er = new Error("not found: " + cmd);
      er.code = "ENOENT";
      return er;
    }
    function getPathInfo(cmd, opt) {
      var colon = opt.colon || COLON;
      var pathEnv = opt.path || process.env.PATH || "";
      var pathExt = [""];
      pathEnv = pathEnv.split(colon);
      var pathExtExe = "";
      if (isWindows) {
        pathEnv.unshift(process.cwd());
        pathExtExe = opt.pathExt || process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM";
        pathExt = pathExtExe.split(colon);
        if (cmd.indexOf(".") !== -1 && pathExt[0] !== "")
          pathExt.unshift("");
      }
      if (cmd.match(/\//) || isWindows && cmd.match(/\\/))
        pathEnv = [""];
      return {
        env: pathEnv,
        ext: pathExt,
        extExe: pathExtExe
      };
    }
    function which(cmd, opt, cb) {
      if (typeof opt === "function") {
        cb = opt;
        opt = {};
      }
      var info = getPathInfo(cmd, opt);
      var pathEnv = info.env;
      var pathExt = info.ext;
      var pathExtExe = info.extExe;
      var found = [];
      (function F(i, l) {
        if (i === l) {
          if (opt.all && found.length)
            return cb(null, found);
          else
            return cb(getNotFoundError(cmd));
        }
        var pathPart = pathEnv[i];
        if (pathPart.charAt(0) === '"' && pathPart.slice(-1) === '"')
          pathPart = pathPart.slice(1, -1);
        var p = path10.join(pathPart, cmd);
        if (!pathPart && /^\.[\\\/]/.test(cmd)) {
          p = cmd.slice(0, 2) + p;
        }
        ;
        (function E(ii, ll) {
          if (ii === ll) return F(i + 1, l);
          var ext = pathExt[ii];
          isexe(p + ext, { pathExt: pathExtExe }, function(er, is) {
            if (!er && is) {
              if (opt.all)
                found.push(p + ext);
              else
                return cb(null, p + ext);
            }
            return E(ii + 1, ll);
          });
        })(0, pathExt.length);
      })(0, pathEnv.length);
    }
    function whichSync(cmd, opt) {
      opt = opt || {};
      var info = getPathInfo(cmd, opt);
      var pathEnv = info.env;
      var pathExt = info.ext;
      var pathExtExe = info.extExe;
      var found = [];
      for (var i = 0, l = pathEnv.length; i < l; i++) {
        var pathPart = pathEnv[i];
        if (pathPart.charAt(0) === '"' && pathPart.slice(-1) === '"')
          pathPart = pathPart.slice(1, -1);
        var p = path10.join(pathPart, cmd);
        if (!pathPart && /^\.[\\\/]/.test(cmd)) {
          p = cmd.slice(0, 2) + p;
        }
        for (var j = 0, ll = pathExt.length; j < ll; j++) {
          var cur = p + pathExt[j];
          var is;
          try {
            is = isexe.sync(cur, { pathExt: pathExtExe });
            if (is) {
              if (opt.all)
                found.push(cur);
              else
                return cur;
            }
          } catch (ex) {
          }
        }
      }
      if (opt.all && found.length)
        return found;
      if (opt.nothrow)
        return null;
      throw getNotFoundError(cmd);
    }
  }
});

// node_modules/fluent-ffmpeg/lib/utils.js
var require_utils = __commonJS({
  "node_modules/fluent-ffmpeg/lib/utils.js"(exports2, module2) {
    "use strict";
    var exec = require("child_process").exec;
    var isWindows = require("os").platform().match(/win(32|64)/);
    var which = require_which();
    var nlRegexp = /\r\n|\r|\n/g;
    var streamRegexp = /^\[?(.*?)\]?$/;
    var filterEscapeRegexp = /[,]/;
    var whichCache = {};
    function parseProgressLine(line) {
      var progress = {};
      line = line.replace(/=\s+/g, "=").trim();
      var progressParts = line.split(" ");
      for (var i = 0; i < progressParts.length; i++) {
        var progressSplit = progressParts[i].split("=", 2);
        var key = progressSplit[0];
        var value = progressSplit[1];
        if (typeof value === "undefined")
          return null;
        progress[key] = value;
      }
      return progress;
    }
    var utils = module2.exports = {
      isWindows,
      streamRegexp,
      /**
       * Copy an object keys into another one
       *
       * @param {Object} source source object
       * @param {Object} dest destination object
       * @private
       */
      copy: function(source2, dest) {
        Object.keys(source2).forEach(function(key) {
          dest[key] = source2[key];
        });
      },
      /**
       * Create an argument list
       *
       * Returns a function that adds new arguments to the list.
       * It also has the following methods:
       * - clear() empties the argument list
       * - get() returns the argument list
       * - find(arg, count) finds 'arg' in the list and return the following 'count' items, or undefined if not found
       * - remove(arg, count) remove 'arg' in the list as well as the following 'count' items
       *
       * @private
       */
      args: function() {
        var list = [];
        var argfunc = function() {
          if (arguments.length === 1 && Array.isArray(arguments[0])) {
            list = list.concat(arguments[0]);
          } else {
            list = list.concat([].slice.call(arguments));
          }
        };
        argfunc.clear = function() {
          list = [];
        };
        argfunc.get = function() {
          return list;
        };
        argfunc.find = function(arg, count) {
          var index = list.indexOf(arg);
          if (index !== -1) {
            return list.slice(index + 1, index + 1 + (count || 0));
          }
        };
        argfunc.remove = function(arg, count) {
          var index = list.indexOf(arg);
          if (index !== -1) {
            list.splice(index, (count || 0) + 1);
          }
        };
        argfunc.clone = function() {
          var cloned = utils.args();
          cloned(list);
          return cloned;
        };
        return argfunc;
      },
      /**
       * Generate filter strings
       *
       * @param {String[]|Object[]} filters filter specifications. When using objects,
       *   each must have the following properties:
       * @param {String} filters.filter filter name
       * @param {String|Array} [filters.inputs] (array of) input stream specifier(s) for the filter,
       *   defaults to ffmpeg automatically choosing the first unused matching streams
       * @param {String|Array} [filters.outputs] (array of) output stream specifier(s) for the filter,
       *   defaults to ffmpeg automatically assigning the output to the output file
       * @param {Object|String|Array} [filters.options] filter options, can be omitted to not set any options
       * @return String[]
       * @private
       */
      makeFilterStrings: function(filters) {
        return filters.map(function(filterSpec) {
          if (typeof filterSpec === "string") {
            return filterSpec;
          }
          var filterString = "";
          if (Array.isArray(filterSpec.inputs)) {
            filterString += filterSpec.inputs.map(function(streamSpec) {
              return streamSpec.replace(streamRegexp, "[$1]");
            }).join("");
          } else if (typeof filterSpec.inputs === "string") {
            filterString += filterSpec.inputs.replace(streamRegexp, "[$1]");
          }
          filterString += filterSpec.filter;
          if (filterSpec.options) {
            if (typeof filterSpec.options === "string" || typeof filterSpec.options === "number") {
              filterString += "=" + filterSpec.options;
            } else if (Array.isArray(filterSpec.options)) {
              filterString += "=" + filterSpec.options.map(function(option) {
                if (typeof option === "string" && option.match(filterEscapeRegexp)) {
                  return "'" + option + "'";
                } else {
                  return option;
                }
              }).join(":");
            } else if (Object.keys(filterSpec.options).length) {
              filterString += "=" + Object.keys(filterSpec.options).map(function(option) {
                var value = filterSpec.options[option];
                if (typeof value === "string" && value.match(filterEscapeRegexp)) {
                  value = "'" + value + "'";
                }
                return option + "=" + value;
              }).join(":");
            }
          }
          if (Array.isArray(filterSpec.outputs)) {
            filterString += filterSpec.outputs.map(function(streamSpec) {
              return streamSpec.replace(streamRegexp, "[$1]");
            }).join("");
          } else if (typeof filterSpec.outputs === "string") {
            filterString += filterSpec.outputs.replace(streamRegexp, "[$1]");
          }
          return filterString;
        });
      },
      /**
       * Search for an executable
       *
       * Uses 'which' or 'where' depending on platform
       *
       * @param {String} name executable name
       * @param {Function} callback callback with signature (err, path)
       * @private
       */
      which: function(name, callback) {
        if (name in whichCache) {
          return callback(null, whichCache[name]);
        }
        which(name, function(err, result) {
          if (err) {
            return callback(null, whichCache[name] = "");
          }
          callback(null, whichCache[name] = result);
        });
      },
      /**
       * Convert a [[hh:]mm:]ss[.xxx] timemark into seconds
       *
       * @param {String} timemark timemark string
       * @return Number
       * @private
       */
      timemarkToSeconds: function(timemark) {
        if (typeof timemark === "number") {
          return timemark;
        }
        if (timemark.indexOf(":") === -1 && timemark.indexOf(".") >= 0) {
          return Number(timemark);
        }
        var parts = timemark.split(":");
        var secs = Number(parts.pop());
        if (parts.length) {
          secs += Number(parts.pop()) * 60;
        }
        if (parts.length) {
          secs += Number(parts.pop()) * 3600;
        }
        return secs;
      },
      /**
       * Extract codec data from ffmpeg stderr and emit 'codecData' event if appropriate
       * Call it with an initially empty codec object once with each line of stderr output until it returns true
       *
       * @param {FfmpegCommand} command event emitter
       * @param {String} stderrLine ffmpeg stderr output line
       * @param {Object} codecObject object used to accumulate codec data between calls
       * @return {Boolean} true if codec data is complete (and event was emitted), false otherwise
       * @private
       */
      extractCodecData: function(command, stderrLine, codecsObject) {
        var inputPattern = /Input #[0-9]+, ([^ ]+),/;
        var durPattern = /Duration\: ([^,]+)/;
        var audioPattern = /Audio\: (.*)/;
        var videoPattern = /Video\: (.*)/;
        if (!("inputStack" in codecsObject)) {
          codecsObject.inputStack = [];
          codecsObject.inputIndex = -1;
          codecsObject.inInput = false;
        }
        var inputStack = codecsObject.inputStack;
        var inputIndex = codecsObject.inputIndex;
        var inInput = codecsObject.inInput;
        var format, dur, audio, video;
        if (format = stderrLine.match(inputPattern)) {
          inInput = codecsObject.inInput = true;
          inputIndex = codecsObject.inputIndex = codecsObject.inputIndex + 1;
          inputStack[inputIndex] = { format: format[1], audio: "", video: "", duration: "" };
        } else if (inInput && (dur = stderrLine.match(durPattern))) {
          inputStack[inputIndex].duration = dur[1];
        } else if (inInput && (audio = stderrLine.match(audioPattern))) {
          audio = audio[1].split(", ");
          inputStack[inputIndex].audio = audio[0];
          inputStack[inputIndex].audio_details = audio;
        } else if (inInput && (video = stderrLine.match(videoPattern))) {
          video = video[1].split(", ");
          inputStack[inputIndex].video = video[0];
          inputStack[inputIndex].video_details = video;
        } else if (/Output #\d+/.test(stderrLine)) {
          inInput = codecsObject.inInput = false;
        } else if (/Stream mapping:|Press (\[q\]|ctrl-c) to stop/.test(stderrLine)) {
          command.emit.apply(command, ["codecData"].concat(inputStack));
          return true;
        }
        return false;
      },
      /**
       * Extract progress data from ffmpeg stderr and emit 'progress' event if appropriate
       *
       * @param {FfmpegCommand} command event emitter
       * @param {String} stderrLine ffmpeg stderr data
       * @private
       */
      extractProgress: function(command, stderrLine) {
        var progress = parseProgressLine(stderrLine);
        if (progress) {
          var ret2 = {
            frames: parseInt(progress.frame, 10),
            currentFps: parseInt(progress.fps, 10),
            currentKbps: progress.bitrate ? parseFloat(progress.bitrate.replace("kbits/s", "")) : 0,
            targetSize: parseInt(progress.size || progress.Lsize, 10),
            timemark: progress.time
          };
          if (command._ffprobeData && command._ffprobeData.format && command._ffprobeData.format.duration) {
            var duration = Number(command._ffprobeData.format.duration);
            if (!isNaN(duration))
              ret2.percent = utils.timemarkToSeconds(ret2.timemark) / duration * 100;
          }
          command.emit("progress", ret2);
        }
      },
      /**
       * Extract error message(s) from ffmpeg stderr
       *
       * @param {String} stderr ffmpeg stderr data
       * @return {String}
       * @private
       */
      extractError: function(stderr) {
        return stderr.split(nlRegexp).reduce(function(messages, message) {
          if (message.charAt(0) === " " || message.charAt(0) === "[") {
            return [];
          } else {
            messages.push(message);
            return messages;
          }
        }, []).join("\n");
      },
      /**
       * Creates a line ring buffer object with the following methods:
       * - append(str) : appends a string or buffer
       * - get() : returns the whole string
       * - close() : prevents further append() calls and does a last call to callbacks
       * - callback(cb) : calls cb for each line (incl. those already in the ring)
       *
       * @param {Number} maxLines maximum number of lines to store (<= 0 for unlimited)
       */
      linesRing: function(maxLines) {
        var cbs = [];
        var lines = [];
        var current = null;
        var closed = false;
        var max = maxLines - 1;
        function emit(line) {
          cbs.forEach(function(cb) {
            cb(line);
          });
        }
        return {
          callback: function(cb) {
            lines.forEach(function(l) {
              cb(l);
            });
            cbs.push(cb);
          },
          append: function(str) {
            if (closed) return;
            if (str instanceof Buffer) str = "" + str;
            if (!str || str.length === 0) return;
            var newLines = str.split(nlRegexp);
            if (newLines.length === 1) {
              if (current !== null) {
                current = current + newLines.shift();
              } else {
                current = newLines.shift();
              }
            } else {
              if (current !== null) {
                current = current + newLines.shift();
                emit(current);
                lines.push(current);
              }
              current = newLines.pop();
              newLines.forEach(function(l) {
                emit(l);
                lines.push(l);
              });
              if (max > -1 && lines.length > max) {
                lines.splice(0, lines.length - max);
              }
            }
          },
          get: function() {
            if (current !== null) {
              return lines.concat([current]).join("\n");
            } else {
              return lines.join("\n");
            }
          },
          close: function() {
            if (closed) return;
            if (current !== null) {
              emit(current);
              lines.push(current);
              if (max > -1 && lines.length > max) {
                lines.shift();
              }
              current = null;
            }
            closed = true;
          }
        };
      }
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/inputs.js
var require_inputs = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/inputs.js"(exports2, module2) {
    "use strict";
    var utils = require_utils();
    module2.exports = function(proto) {
      proto.mergeAdd = proto.addInput = proto.input = function(source2) {
        var isFile = false;
        var isStream = false;
        if (typeof source2 !== "string") {
          if (!("readable" in source2) || !source2.readable) {
            throw new Error("Invalid input");
          }
          var hasInputStream = this._inputs.some(function(input) {
            return input.isStream;
          });
          if (hasInputStream) {
            throw new Error("Only one input stream is supported");
          }
          isStream = true;
          source2.pause();
        } else {
          var protocol = source2.match(/^([a-z]{2,}):/i);
          isFile = !protocol || protocol[0] === "file";
        }
        this._inputs.push(this._currentInput = {
          source: source2,
          isFile,
          isStream,
          options: utils.args()
        });
        return this;
      };
      proto.withInputFormat = proto.inputFormat = proto.fromFormat = function(format) {
        if (!this._currentInput) {
          throw new Error("No input specified");
        }
        this._currentInput.options("-f", format);
        return this;
      };
      proto.withInputFps = proto.withInputFPS = proto.withFpsInput = proto.withFPSInput = proto.inputFPS = proto.inputFps = proto.fpsInput = proto.FPSInput = function(fps) {
        if (!this._currentInput) {
          throw new Error("No input specified");
        }
        this._currentInput.options("-r", fps);
        return this;
      };
      proto.nativeFramerate = proto.withNativeFramerate = proto.native = function() {
        if (!this._currentInput) {
          throw new Error("No input specified");
        }
        this._currentInput.options("-re");
        return this;
      };
      proto.setStartTime = proto.seekInput = function(seek) {
        if (!this._currentInput) {
          throw new Error("No input specified");
        }
        this._currentInput.options("-ss", seek);
        return this;
      };
      proto.loop = function(duration) {
        if (!this._currentInput) {
          throw new Error("No input specified");
        }
        this._currentInput.options("-loop", "1");
        if (typeof duration !== "undefined") {
          this.duration(duration);
        }
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/audio.js
var require_audio = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/audio.js"(exports2, module2) {
    "use strict";
    var utils = require_utils();
    module2.exports = function(proto) {
      proto.withNoAudio = proto.noAudio = function() {
        this._currentOutput.audio.clear();
        this._currentOutput.audioFilters.clear();
        this._currentOutput.audio("-an");
        return this;
      };
      proto.withAudioCodec = proto.audioCodec = function(codec) {
        this._currentOutput.audio("-acodec", codec);
        return this;
      };
      proto.withAudioBitrate = proto.audioBitrate = function(bitrate) {
        this._currentOutput.audio("-b:a", ("" + bitrate).replace(/k?$/, "k"));
        return this;
      };
      proto.withAudioChannels = proto.audioChannels = function(channels) {
        this._currentOutput.audio("-ac", channels);
        return this;
      };
      proto.withAudioFrequency = proto.audioFrequency = function(freq) {
        this._currentOutput.audio("-ar", freq);
        return this;
      };
      proto.withAudioQuality = proto.audioQuality = function(quality) {
        this._currentOutput.audio("-aq", quality);
        return this;
      };
      proto.withAudioFilter = proto.withAudioFilters = proto.audioFilter = proto.audioFilters = function(filters) {
        if (arguments.length > 1) {
          filters = [].slice.call(arguments);
        }
        if (!Array.isArray(filters)) {
          filters = [filters];
        }
        this._currentOutput.audioFilters(utils.makeFilterStrings(filters));
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/video.js
var require_video = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/video.js"(exports2, module2) {
    "use strict";
    var utils = require_utils();
    module2.exports = function(proto) {
      proto.withNoVideo = proto.noVideo = function() {
        this._currentOutput.video.clear();
        this._currentOutput.videoFilters.clear();
        this._currentOutput.video("-vn");
        return this;
      };
      proto.withVideoCodec = proto.videoCodec = function(codec) {
        this._currentOutput.video("-vcodec", codec);
        return this;
      };
      proto.withVideoBitrate = proto.videoBitrate = function(bitrate, constant) {
        bitrate = ("" + bitrate).replace(/k?$/, "k");
        this._currentOutput.video("-b:v", bitrate);
        if (constant) {
          this._currentOutput.video(
            "-maxrate",
            bitrate,
            "-minrate",
            bitrate,
            "-bufsize",
            "3M"
          );
        }
        return this;
      };
      proto.withVideoFilter = proto.withVideoFilters = proto.videoFilter = proto.videoFilters = function(filters) {
        if (arguments.length > 1) {
          filters = [].slice.call(arguments);
        }
        if (!Array.isArray(filters)) {
          filters = [filters];
        }
        this._currentOutput.videoFilters(utils.makeFilterStrings(filters));
        return this;
      };
      proto.withOutputFps = proto.withOutputFPS = proto.withFpsOutput = proto.withFPSOutput = proto.withFps = proto.withFPS = proto.outputFPS = proto.outputFps = proto.fpsOutput = proto.FPSOutput = proto.fps = proto.FPS = function(fps) {
        this._currentOutput.video("-r", fps);
        return this;
      };
      proto.takeFrames = proto.withFrames = proto.frames = function(frames) {
        this._currentOutput.video("-vframes", frames);
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/videosize.js
var require_videosize = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/videosize.js"(exports2, module2) {
    "use strict";
    function getScalePadFilters(width, height, aspect, color) {
      return [
        /*
          In both cases, we first have to scale the input to match the requested size.
          When using computed width/height, we truncate them to multiples of 2
         */
        {
          filter: "scale",
          options: {
            w: "if(gt(a," + aspect + ")," + width + ",trunc(" + height + "*a/2)*2)",
            h: "if(lt(a," + aspect + ")," + height + ",trunc(" + width + "/a/2)*2)"
          }
        },
        /*
          Then we pad the scaled input to match the target size
          (here iw and ih refer to the padding input, i.e the scaled output)
         */
        {
          filter: "pad",
          options: {
            w: width,
            h: height,
            x: "if(gt(a," + aspect + "),0,(" + width + "-iw)/2)",
            y: "if(lt(a," + aspect + "),0,(" + height + "-ih)/2)",
            color
          }
        }
      ];
    }
    function createSizeFilters(output, key, value) {
      var data = output.sizeData = output.sizeData || {};
      data[key] = value;
      if (!("size" in data)) {
        return [];
      }
      var fixedSize = data.size.match(/([0-9]+)x([0-9]+)/);
      var fixedWidth = data.size.match(/([0-9]+)x\?/);
      var fixedHeight = data.size.match(/\?x([0-9]+)/);
      var percentRatio = data.size.match(/\b([0-9]{1,3})%/);
      var width, height, aspect;
      if (percentRatio) {
        var ratio = Number(percentRatio[1]) / 100;
        return [{
          filter: "scale",
          options: {
            w: "trunc(iw*" + ratio + "/2)*2",
            h: "trunc(ih*" + ratio + "/2)*2"
          }
        }];
      } else if (fixedSize) {
        width = Math.round(Number(fixedSize[1]) / 2) * 2;
        height = Math.round(Number(fixedSize[2]) / 2) * 2;
        aspect = width / height;
        if (data.pad) {
          return getScalePadFilters(width, height, aspect, data.pad);
        } else {
          return [{ filter: "scale", options: { w: width, h: height } }];
        }
      } else if (fixedWidth || fixedHeight) {
        if ("aspect" in data) {
          width = fixedWidth ? fixedWidth[1] : Math.round(Number(fixedHeight[1]) * data.aspect);
          height = fixedHeight ? fixedHeight[1] : Math.round(Number(fixedWidth[1]) / data.aspect);
          width = Math.round(width / 2) * 2;
          height = Math.round(height / 2) * 2;
          if (data.pad) {
            return getScalePadFilters(width, height, data.aspect, data.pad);
          } else {
            return [{ filter: "scale", options: { w: width, h: height } }];
          }
        } else {
          if (fixedWidth) {
            return [{
              filter: "scale",
              options: {
                w: Math.round(Number(fixedWidth[1]) / 2) * 2,
                h: "trunc(ow/a/2)*2"
              }
            }];
          } else {
            return [{
              filter: "scale",
              options: {
                w: "trunc(oh*a/2)*2",
                h: Math.round(Number(fixedHeight[1]) / 2) * 2
              }
            }];
          }
        }
      } else {
        throw new Error("Invalid size specified: " + data.size);
      }
    }
    module2.exports = function(proto) {
      proto.keepPixelAspect = // Only for compatibility, this is not about keeping _pixel_ aspect ratio
      proto.keepDisplayAspect = proto.keepDisplayAspectRatio = proto.keepDAR = function() {
        return this.videoFilters([
          {
            filter: "scale",
            options: {
              w: "if(gt(sar,1),iw*sar,iw)",
              h: "if(lt(sar,1),ih/sar,ih)"
            }
          },
          {
            filter: "setsar",
            options: "1"
          }
        ]);
      };
      proto.withSize = proto.setSize = proto.size = function(size) {
        var filters = createSizeFilters(this._currentOutput, "size", size);
        this._currentOutput.sizeFilters.clear();
        this._currentOutput.sizeFilters(filters);
        return this;
      };
      proto.withAspect = proto.withAspectRatio = proto.setAspect = proto.setAspectRatio = proto.aspect = proto.aspectRatio = function(aspect) {
        var a = Number(aspect);
        if (isNaN(a)) {
          var match = aspect.match(/^(\d+):(\d+)$/);
          if (match) {
            a = Number(match[1]) / Number(match[2]);
          } else {
            throw new Error("Invalid aspect ratio: " + aspect);
          }
        }
        var filters = createSizeFilters(this._currentOutput, "aspect", a);
        this._currentOutput.sizeFilters.clear();
        this._currentOutput.sizeFilters(filters);
        return this;
      };
      proto.applyAutopadding = proto.applyAutoPadding = proto.applyAutopad = proto.applyAutoPad = proto.withAutopadding = proto.withAutoPadding = proto.withAutopad = proto.withAutoPad = proto.autoPad = proto.autopad = function(pad, color) {
        if (typeof pad === "string") {
          color = pad;
          pad = true;
        }
        if (typeof pad === "undefined") {
          pad = true;
        }
        var filters = createSizeFilters(this._currentOutput, "pad", pad ? color || "black" : false);
        this._currentOutput.sizeFilters.clear();
        this._currentOutput.sizeFilters(filters);
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/output.js
var require_output = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/output.js"(exports2, module2) {
    "use strict";
    var utils = require_utils();
    module2.exports = function(proto) {
      proto.addOutput = proto.output = function(target, pipeopts) {
        var isFile = false;
        if (!target && this._currentOutput) {
          throw new Error("Invalid output");
        }
        if (target && typeof target !== "string") {
          if (!("writable" in target) || !target.writable) {
            throw new Error("Invalid output");
          }
        } else if (typeof target === "string") {
          var protocol = target.match(/^([a-z]{2,}):/i);
          isFile = !protocol || protocol[0] === "file";
        }
        if (target && !("target" in this._currentOutput)) {
          this._currentOutput.target = target;
          this._currentOutput.isFile = isFile;
          this._currentOutput.pipeopts = pipeopts || {};
        } else {
          if (target && typeof target !== "string") {
            var hasOutputStream = this._outputs.some(function(output) {
              return typeof output.target !== "string";
            });
            if (hasOutputStream) {
              throw new Error("Only one output stream is supported");
            }
          }
          this._outputs.push(this._currentOutput = {
            target,
            isFile,
            flags: {},
            pipeopts: pipeopts || {}
          });
          var self2 = this;
          ["audio", "audioFilters", "video", "videoFilters", "sizeFilters", "options"].forEach(function(key) {
            self2._currentOutput[key] = utils.args();
          });
          if (!target) {
            delete this._currentOutput.target;
          }
        }
        return this;
      };
      proto.seekOutput = proto.seek = function(seek) {
        this._currentOutput.options("-ss", seek);
        return this;
      };
      proto.withDuration = proto.setDuration = proto.duration = function(duration) {
        this._currentOutput.options("-t", duration);
        return this;
      };
      proto.toFormat = proto.withOutputFormat = proto.outputFormat = proto.format = function(format) {
        this._currentOutput.options("-f", format);
        return this;
      };
      proto.map = function(spec) {
        this._currentOutput.options("-map", spec.replace(utils.streamRegexp, "[$1]"));
        return this;
      };
      proto.updateFlvMetadata = proto.flvmeta = function() {
        this._currentOutput.flags.flvmeta = true;
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/custom.js
var require_custom = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/custom.js"(exports2, module2) {
    "use strict";
    var utils = require_utils();
    module2.exports = function(proto) {
      proto.addInputOption = proto.addInputOptions = proto.withInputOption = proto.withInputOptions = proto.inputOption = proto.inputOptions = function(options) {
        if (!this._currentInput) {
          throw new Error("No input specified");
        }
        var doSplit = true;
        if (arguments.length > 1) {
          options = [].slice.call(arguments);
          doSplit = false;
        }
        if (!Array.isArray(options)) {
          options = [options];
        }
        this._currentInput.options(options.reduce(function(options2, option) {
          var split = String(option).split(" ");
          if (doSplit && split.length === 2) {
            options2.push(split[0], split[1]);
          } else {
            options2.push(option);
          }
          return options2;
        }, []));
        return this;
      };
      proto.addOutputOption = proto.addOutputOptions = proto.addOption = proto.addOptions = proto.withOutputOption = proto.withOutputOptions = proto.withOption = proto.withOptions = proto.outputOption = proto.outputOptions = function(options) {
        var doSplit = true;
        if (arguments.length > 1) {
          options = [].slice.call(arguments);
          doSplit = false;
        }
        if (!Array.isArray(options)) {
          options = [options];
        }
        this._currentOutput.options(options.reduce(function(options2, option) {
          var split = String(option).split(" ");
          if (doSplit && split.length === 2) {
            options2.push(split[0], split[1]);
          } else {
            options2.push(option);
          }
          return options2;
        }, []));
        return this;
      };
      proto.filterGraph = proto.complexFilter = function(spec, map) {
        this._complexFilters.clear();
        if (!Array.isArray(spec)) {
          spec = [spec];
        }
        this._complexFilters("-filter_complex", utils.makeFilterStrings(spec).join(";"));
        if (Array.isArray(map)) {
          var self2 = this;
          map.forEach(function(streamSpec) {
            self2._complexFilters("-map", streamSpec.replace(utils.streamRegexp, "[$1]"));
          });
        } else if (typeof map === "string") {
          this._complexFilters("-map", map.replace(utils.streamRegexp, "[$1]"));
        }
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/options/misc.js
var require_misc = __commonJS({
  "node_modules/fluent-ffmpeg/lib/options/misc.js"(exports2, module2) {
    "use strict";
    var path10 = require("path");
    module2.exports = function(proto) {
      proto.usingPreset = proto.preset = function(preset) {
        if (typeof preset === "function") {
          preset(this);
        } else {
          try {
            var modulePath = path10.join(this.options.presets, preset);
            var module3 = require(modulePath);
            if (typeof module3.load === "function") {
              module3.load(this);
            } else {
              throw new Error("preset " + modulePath + " has no load() function");
            }
          } catch (err) {
            throw new Error("preset " + modulePath + " could not be loaded: " + err.message);
          }
        }
        return this;
      };
    };
  }
});

// node_modules/async/lib/async.js
var require_async = __commonJS({
  "node_modules/async/lib/async.js"(exports2, module2) {
    (function() {
      var async = {};
      var root2, previous_async;
      root2 = this;
      if (root2 != null) {
        previous_async = root2.async;
      }
      async.noConflict = function() {
        root2.async = previous_async;
        return async;
      };
      function only_once(fn) {
        var called = false;
        return function() {
          if (called) throw new Error("Callback was already called.");
          called = true;
          fn.apply(root2, arguments);
        };
      }
      var _each = function(arr, iterator) {
        if (arr.forEach) {
          return arr.forEach(iterator);
        }
        for (var i = 0; i < arr.length; i += 1) {
          iterator(arr[i], i, arr);
        }
      };
      var _map = function(arr, iterator) {
        if (arr.map) {
          return arr.map(iterator);
        }
        var results = [];
        _each(arr, function(x, i, a) {
          results.push(iterator(x, i, a));
        });
        return results;
      };
      var _reduce = function(arr, iterator, memo) {
        if (arr.reduce) {
          return arr.reduce(iterator, memo);
        }
        _each(arr, function(x, i, a) {
          memo = iterator(memo, x, i, a);
        });
        return memo;
      };
      var _keys = function(obj2) {
        if (Object.keys) {
          return Object.keys(obj2);
        }
        var keys = [];
        for (var k in obj2) {
          if (obj2.hasOwnProperty(k)) {
            keys.push(k);
          }
        }
        return keys;
      };
      if (typeof process === "undefined" || !process.nextTick) {
        if (typeof setImmediate === "function") {
          async.nextTick = function(fn) {
            setImmediate(fn);
          };
          async.setImmediate = async.nextTick;
        } else {
          async.nextTick = function(fn) {
            setTimeout(fn, 0);
          };
          async.setImmediate = async.nextTick;
        }
      } else {
        async.nextTick = process.nextTick;
        if (typeof setImmediate !== "undefined") {
          async.setImmediate = function(fn) {
            setImmediate(fn);
          };
        } else {
          async.setImmediate = async.nextTick;
        }
      }
      async.each = function(arr, iterator, callback) {
        callback = callback || function() {
        };
        if (!arr.length) {
          return callback();
        }
        var completed = 0;
        _each(arr, function(x) {
          iterator(x, only_once(function(err) {
            if (err) {
              callback(err);
              callback = function() {
              };
            } else {
              completed += 1;
              if (completed >= arr.length) {
                callback(null);
              }
            }
          }));
        });
      };
      async.forEach = async.each;
      async.eachSeries = function(arr, iterator, callback) {
        callback = callback || function() {
        };
        if (!arr.length) {
          return callback();
        }
        var completed = 0;
        var iterate = function() {
          iterator(arr[completed], function(err) {
            if (err) {
              callback(err);
              callback = function() {
              };
            } else {
              completed += 1;
              if (completed >= arr.length) {
                callback(null);
              } else {
                iterate();
              }
            }
          });
        };
        iterate();
      };
      async.forEachSeries = async.eachSeries;
      async.eachLimit = function(arr, limit, iterator, callback) {
        var fn = _eachLimit(limit);
        fn.apply(null, [arr, iterator, callback]);
      };
      async.forEachLimit = async.eachLimit;
      var _eachLimit = function(limit) {
        return function(arr, iterator, callback) {
          callback = callback || function() {
          };
          if (!arr.length || limit <= 0) {
            return callback();
          }
          var completed = 0;
          var started = 0;
          var running = 0;
          (function replenish() {
            if (completed >= arr.length) {
              return callback();
            }
            while (running < limit && started < arr.length) {
              started += 1;
              running += 1;
              iterator(arr[started - 1], function(err) {
                if (err) {
                  callback(err);
                  callback = function() {
                  };
                } else {
                  completed += 1;
                  running -= 1;
                  if (completed >= arr.length) {
                    callback();
                  } else {
                    replenish();
                  }
                }
              });
            }
          })();
        };
      };
      var doParallel = function(fn) {
        return function() {
          var args = Array.prototype.slice.call(arguments);
          return fn.apply(null, [async.each].concat(args));
        };
      };
      var doParallelLimit = function(limit, fn) {
        return function() {
          var args = Array.prototype.slice.call(arguments);
          return fn.apply(null, [_eachLimit(limit)].concat(args));
        };
      };
      var doSeries = function(fn) {
        return function() {
          var args = Array.prototype.slice.call(arguments);
          return fn.apply(null, [async.eachSeries].concat(args));
        };
      };
      var _asyncMap = function(eachfn, arr, iterator, callback) {
        var results = [];
        arr = _map(arr, function(x, i) {
          return { index: i, value: x };
        });
        eachfn(arr, function(x, callback2) {
          iterator(x.value, function(err, v) {
            results[x.index] = v;
            callback2(err);
          });
        }, function(err) {
          callback(err, results);
        });
      };
      async.map = doParallel(_asyncMap);
      async.mapSeries = doSeries(_asyncMap);
      async.mapLimit = function(arr, limit, iterator, callback) {
        return _mapLimit(limit)(arr, iterator, callback);
      };
      var _mapLimit = function(limit) {
        return doParallelLimit(limit, _asyncMap);
      };
      async.reduce = function(arr, memo, iterator, callback) {
        async.eachSeries(arr, function(x, callback2) {
          iterator(memo, x, function(err, v) {
            memo = v;
            callback2(err);
          });
        }, function(err) {
          callback(err, memo);
        });
      };
      async.inject = async.reduce;
      async.foldl = async.reduce;
      async.reduceRight = function(arr, memo, iterator, callback) {
        var reversed = _map(arr, function(x) {
          return x;
        }).reverse();
        async.reduce(reversed, memo, iterator, callback);
      };
      async.foldr = async.reduceRight;
      var _filter = function(eachfn, arr, iterator, callback) {
        var results = [];
        arr = _map(arr, function(x, i) {
          return { index: i, value: x };
        });
        eachfn(arr, function(x, callback2) {
          iterator(x.value, function(v) {
            if (v) {
              results.push(x);
            }
            callback2();
          });
        }, function(err) {
          callback(_map(results.sort(function(a, b) {
            return a.index - b.index;
          }), function(x) {
            return x.value;
          }));
        });
      };
      async.filter = doParallel(_filter);
      async.filterSeries = doSeries(_filter);
      async.select = async.filter;
      async.selectSeries = async.filterSeries;
      var _reject = function(eachfn, arr, iterator, callback) {
        var results = [];
        arr = _map(arr, function(x, i) {
          return { index: i, value: x };
        });
        eachfn(arr, function(x, callback2) {
          iterator(x.value, function(v) {
            if (!v) {
              results.push(x);
            }
            callback2();
          });
        }, function(err) {
          callback(_map(results.sort(function(a, b) {
            return a.index - b.index;
          }), function(x) {
            return x.value;
          }));
        });
      };
      async.reject = doParallel(_reject);
      async.rejectSeries = doSeries(_reject);
      var _detect = function(eachfn, arr, iterator, main_callback) {
        eachfn(arr, function(x, callback) {
          iterator(x, function(result) {
            if (result) {
              main_callback(x);
              main_callback = function() {
              };
            } else {
              callback();
            }
          });
        }, function(err) {
          main_callback();
        });
      };
      async.detect = doParallel(_detect);
      async.detectSeries = doSeries(_detect);
      async.some = function(arr, iterator, main_callback) {
        async.each(arr, function(x, callback) {
          iterator(x, function(v) {
            if (v) {
              main_callback(true);
              main_callback = function() {
              };
            }
            callback();
          });
        }, function(err) {
          main_callback(false);
        });
      };
      async.any = async.some;
      async.every = function(arr, iterator, main_callback) {
        async.each(arr, function(x, callback) {
          iterator(x, function(v) {
            if (!v) {
              main_callback(false);
              main_callback = function() {
              };
            }
            callback();
          });
        }, function(err) {
          main_callback(true);
        });
      };
      async.all = async.every;
      async.sortBy = function(arr, iterator, callback) {
        async.map(arr, function(x, callback2) {
          iterator(x, function(err, criteria) {
            if (err) {
              callback2(err);
            } else {
              callback2(null, { value: x, criteria });
            }
          });
        }, function(err, results) {
          if (err) {
            return callback(err);
          } else {
            var fn = function(left, right) {
              var a = left.criteria, b = right.criteria;
              return a < b ? -1 : a > b ? 1 : 0;
            };
            callback(null, _map(results.sort(fn), function(x) {
              return x.value;
            }));
          }
        });
      };
      async.auto = function(tasks, callback) {
        callback = callback || function() {
        };
        var keys = _keys(tasks);
        if (!keys.length) {
          return callback(null);
        }
        var results = {};
        var listeners = [];
        var addListener = function(fn) {
          listeners.unshift(fn);
        };
        var removeListener = function(fn) {
          for (var i = 0; i < listeners.length; i += 1) {
            if (listeners[i] === fn) {
              listeners.splice(i, 1);
              return;
            }
          }
        };
        var taskComplete = function() {
          _each(listeners.slice(0), function(fn) {
            fn();
          });
        };
        addListener(function() {
          if (_keys(results).length === keys.length) {
            callback(null, results);
            callback = function() {
            };
          }
        });
        _each(keys, function(k) {
          var task = tasks[k] instanceof Function ? [tasks[k]] : tasks[k];
          var taskCallback = function(err) {
            var args = Array.prototype.slice.call(arguments, 1);
            if (args.length <= 1) {
              args = args[0];
            }
            if (err) {
              var safeResults = {};
              _each(_keys(results), function(rkey) {
                safeResults[rkey] = results[rkey];
              });
              safeResults[k] = args;
              callback(err, safeResults);
              callback = function() {
              };
            } else {
              results[k] = args;
              async.setImmediate(taskComplete);
            }
          };
          var requires = task.slice(0, Math.abs(task.length - 1)) || [];
          var ready = function() {
            return _reduce(requires, function(a, x) {
              return a && results.hasOwnProperty(x);
            }, true) && !results.hasOwnProperty(k);
          };
          if (ready()) {
            task[task.length - 1](taskCallback, results);
          } else {
            var listener = function() {
              if (ready()) {
                removeListener(listener);
                task[task.length - 1](taskCallback, results);
              }
            };
            addListener(listener);
          }
        });
      };
      async.waterfall = function(tasks, callback) {
        callback = callback || function() {
        };
        if (tasks.constructor !== Array) {
          var err = new Error("First argument to waterfall must be an array of functions");
          return callback(err);
        }
        if (!tasks.length) {
          return callback();
        }
        var wrapIterator = function(iterator) {
          return function(err2) {
            if (err2) {
              callback.apply(null, arguments);
              callback = function() {
              };
            } else {
              var args = Array.prototype.slice.call(arguments, 1);
              var next = iterator.next();
              if (next) {
                args.push(wrapIterator(next));
              } else {
                args.push(callback);
              }
              async.setImmediate(function() {
                iterator.apply(null, args);
              });
            }
          };
        };
        wrapIterator(async.iterator(tasks))();
      };
      var _parallel = function(eachfn, tasks, callback) {
        callback = callback || function() {
        };
        if (tasks.constructor === Array) {
          eachfn.map(tasks, function(fn, callback2) {
            if (fn) {
              fn(function(err) {
                var args = Array.prototype.slice.call(arguments, 1);
                if (args.length <= 1) {
                  args = args[0];
                }
                callback2.call(null, err, args);
              });
            }
          }, callback);
        } else {
          var results = {};
          eachfn.each(_keys(tasks), function(k, callback2) {
            tasks[k](function(err) {
              var args = Array.prototype.slice.call(arguments, 1);
              if (args.length <= 1) {
                args = args[0];
              }
              results[k] = args;
              callback2(err);
            });
          }, function(err) {
            callback(err, results);
          });
        }
      };
      async.parallel = function(tasks, callback) {
        _parallel({ map: async.map, each: async.each }, tasks, callback);
      };
      async.parallelLimit = function(tasks, limit, callback) {
        _parallel({ map: _mapLimit(limit), each: _eachLimit(limit) }, tasks, callback);
      };
      async.series = function(tasks, callback) {
        callback = callback || function() {
        };
        if (tasks.constructor === Array) {
          async.mapSeries(tasks, function(fn, callback2) {
            if (fn) {
              fn(function(err) {
                var args = Array.prototype.slice.call(arguments, 1);
                if (args.length <= 1) {
                  args = args[0];
                }
                callback2.call(null, err, args);
              });
            }
          }, callback);
        } else {
          var results = {};
          async.eachSeries(_keys(tasks), function(k, callback2) {
            tasks[k](function(err) {
              var args = Array.prototype.slice.call(arguments, 1);
              if (args.length <= 1) {
                args = args[0];
              }
              results[k] = args;
              callback2(err);
            });
          }, function(err) {
            callback(err, results);
          });
        }
      };
      async.iterator = function(tasks) {
        var makeCallback = function(index) {
          var fn = function() {
            if (tasks.length) {
              tasks[index].apply(null, arguments);
            }
            return fn.next();
          };
          fn.next = function() {
            return index < tasks.length - 1 ? makeCallback(index + 1) : null;
          };
          return fn;
        };
        return makeCallback(0);
      };
      async.apply = function(fn) {
        var args = Array.prototype.slice.call(arguments, 1);
        return function() {
          return fn.apply(
            null,
            args.concat(Array.prototype.slice.call(arguments))
          );
        };
      };
      var _concat = function(eachfn, arr, fn, callback) {
        var r = [];
        eachfn(arr, function(x, cb) {
          fn(x, function(err, y) {
            r = r.concat(y || []);
            cb(err);
          });
        }, function(err) {
          callback(err, r);
        });
      };
      async.concat = doParallel(_concat);
      async.concatSeries = doSeries(_concat);
      async.whilst = function(test, iterator, callback) {
        if (test()) {
          iterator(function(err) {
            if (err) {
              return callback(err);
            }
            async.whilst(test, iterator, callback);
          });
        } else {
          callback();
        }
      };
      async.doWhilst = function(iterator, test, callback) {
        iterator(function(err) {
          if (err) {
            return callback(err);
          }
          if (test()) {
            async.doWhilst(iterator, test, callback);
          } else {
            callback();
          }
        });
      };
      async.until = function(test, iterator, callback) {
        if (!test()) {
          iterator(function(err) {
            if (err) {
              return callback(err);
            }
            async.until(test, iterator, callback);
          });
        } else {
          callback();
        }
      };
      async.doUntil = function(iterator, test, callback) {
        iterator(function(err) {
          if (err) {
            return callback(err);
          }
          if (!test()) {
            async.doUntil(iterator, test, callback);
          } else {
            callback();
          }
        });
      };
      async.queue = function(worker, concurrency) {
        if (concurrency === void 0) {
          concurrency = 1;
        }
        function _insert(q2, data, pos, callback) {
          if (data.constructor !== Array) {
            data = [data];
          }
          _each(data, function(task) {
            var item = {
              data: task,
              callback: typeof callback === "function" ? callback : null
            };
            if (pos) {
              q2.tasks.unshift(item);
            } else {
              q2.tasks.push(item);
            }
            if (q2.saturated && q2.tasks.length === concurrency) {
              q2.saturated();
            }
            async.setImmediate(q2.process);
          });
        }
        var workers = 0;
        var q = {
          tasks: [],
          concurrency,
          saturated: null,
          empty: null,
          drain: null,
          push: function(data, callback) {
            _insert(q, data, false, callback);
          },
          unshift: function(data, callback) {
            _insert(q, data, true, callback);
          },
          process: function() {
            if (workers < q.concurrency && q.tasks.length) {
              var task = q.tasks.shift();
              if (q.empty && q.tasks.length === 0) {
                q.empty();
              }
              workers += 1;
              var next = function() {
                workers -= 1;
                if (task.callback) {
                  task.callback.apply(task, arguments);
                }
                if (q.drain && q.tasks.length + workers === 0) {
                  q.drain();
                }
                q.process();
              };
              var cb = only_once(next);
              worker(task.data, cb);
            }
          },
          length: function() {
            return q.tasks.length;
          },
          running: function() {
            return workers;
          }
        };
        return q;
      };
      async.cargo = function(worker, payload) {
        var working = false, tasks = [];
        var cargo = {
          tasks,
          payload,
          saturated: null,
          empty: null,
          drain: null,
          push: function(data, callback) {
            if (data.constructor !== Array) {
              data = [data];
            }
            _each(data, function(task) {
              tasks.push({
                data: task,
                callback: typeof callback === "function" ? callback : null
              });
              if (cargo.saturated && tasks.length === payload) {
                cargo.saturated();
              }
            });
            async.setImmediate(cargo.process);
          },
          process: function process2() {
            if (working) return;
            if (tasks.length === 0) {
              if (cargo.drain) cargo.drain();
              return;
            }
            var ts = typeof payload === "number" ? tasks.splice(0, payload) : tasks.splice(0);
            var ds = _map(ts, function(task) {
              return task.data;
            });
            if (cargo.empty) cargo.empty();
            working = true;
            worker(ds, function() {
              working = false;
              var args = arguments;
              _each(ts, function(data) {
                if (data.callback) {
                  data.callback.apply(null, args);
                }
              });
              process2();
            });
          },
          length: function() {
            return tasks.length;
          },
          running: function() {
            return working;
          }
        };
        return cargo;
      };
      var _console_fn = function(name) {
        return function(fn) {
          var args = Array.prototype.slice.call(arguments, 1);
          fn.apply(null, args.concat([function(err) {
            var args2 = Array.prototype.slice.call(arguments, 1);
            if (typeof console !== "undefined") {
              if (err) {
                if (console.error) {
                  console.error(err);
                }
              } else if (console[name]) {
                _each(args2, function(x) {
                  console[name](x);
                });
              }
            }
          }]));
        };
      };
      async.log = _console_fn("log");
      async.dir = _console_fn("dir");
      async.memoize = function(fn, hasher) {
        var memo = {};
        var queues = {};
        hasher = hasher || function(x) {
          return x;
        };
        var memoized = function() {
          var args = Array.prototype.slice.call(arguments);
          var callback = args.pop();
          var key = hasher.apply(null, args);
          if (key in memo) {
            callback.apply(null, memo[key]);
          } else if (key in queues) {
            queues[key].push(callback);
          } else {
            queues[key] = [callback];
            fn.apply(null, args.concat([function() {
              memo[key] = arguments;
              var q = queues[key];
              delete queues[key];
              for (var i = 0, l = q.length; i < l; i++) {
                q[i].apply(null, arguments);
              }
            }]));
          }
        };
        memoized.memo = memo;
        memoized.unmemoized = fn;
        return memoized;
      };
      async.unmemoize = function(fn) {
        return function() {
          return (fn.unmemoized || fn).apply(null, arguments);
        };
      };
      async.times = function(count, iterator, callback) {
        var counter = [];
        for (var i = 0; i < count; i++) {
          counter.push(i);
        }
        return async.map(counter, iterator, callback);
      };
      async.timesSeries = function(count, iterator, callback) {
        var counter = [];
        for (var i = 0; i < count; i++) {
          counter.push(i);
        }
        return async.mapSeries(counter, iterator, callback);
      };
      async.compose = function() {
        var fns = Array.prototype.reverse.call(arguments);
        return function() {
          var that = this;
          var args = Array.prototype.slice.call(arguments);
          var callback = args.pop();
          async.reduce(
            fns,
            args,
            function(newargs, fn, cb) {
              fn.apply(that, newargs.concat([function() {
                var err = arguments[0];
                var nextargs = Array.prototype.slice.call(arguments, 1);
                cb(err, nextargs);
              }]));
            },
            function(err, results) {
              callback.apply(that, [err].concat(results));
            }
          );
        };
      };
      var _applyEach = function(eachfn, fns) {
        var go = function() {
          var that = this;
          var args2 = Array.prototype.slice.call(arguments);
          var callback = args2.pop();
          return eachfn(
            fns,
            function(fn, cb) {
              fn.apply(that, args2.concat([cb]));
            },
            callback
          );
        };
        if (arguments.length > 2) {
          var args = Array.prototype.slice.call(arguments, 2);
          return go.apply(this, args);
        } else {
          return go;
        }
      };
      async.applyEach = doParallel(_applyEach);
      async.applyEachSeries = doSeries(_applyEach);
      async.forever = function(fn, callback) {
        function next(err) {
          if (err) {
            if (callback) {
              return callback(err);
            }
            throw err;
          }
          fn(next);
        }
        next();
      };
      if (typeof define !== "undefined" && define.amd) {
        define([], function() {
          return async;
        });
      } else if (typeof module2 !== "undefined" && module2.exports) {
        module2.exports = async;
      } else {
        root2.async = async;
      }
    })();
  }
});

// node_modules/fluent-ffmpeg/lib/processor.js
var require_processor = __commonJS({
  "node_modules/fluent-ffmpeg/lib/processor.js"(exports2, module2) {
    "use strict";
    var spawn = require("child_process").spawn;
    var path10 = require("path");
    var fs15 = require("fs");
    var async = require_async();
    var utils = require_utils();
    function runFfprobe(command) {
      const inputProbeIndex = 0;
      if (command._inputs[inputProbeIndex].isStream) {
        return;
      }
      command.ffprobe(inputProbeIndex, function(err, data) {
        command._ffprobeData = data;
      });
    }
    module2.exports = function(proto) {
      proto._spawnFfmpeg = function(args, options, processCB, endCB) {
        if (typeof options === "function") {
          endCB = processCB;
          processCB = options;
          options = {};
        }
        if (typeof endCB === "undefined") {
          endCB = processCB;
          processCB = function() {
          };
        }
        var maxLines = "stdoutLines" in options ? options.stdoutLines : this.options.stdoutLines;
        this._getFfmpegPath(function(err, command) {
          if (err) {
            return endCB(err);
          } else if (!command || command.length === 0) {
            return endCB(new Error("Cannot find ffmpeg"));
          }
          if (options.niceness && options.niceness !== 0 && !utils.isWindows) {
            args.unshift("-n", options.niceness, command);
            command = "nice";
          }
          var stdoutRing = utils.linesRing(maxLines);
          var stdoutClosed = false;
          var stderrRing = utils.linesRing(maxLines);
          var stderrClosed = false;
          var ffmpegProc = spawn(command, args, options);
          if (ffmpegProc.stderr) {
            ffmpegProc.stderr.setEncoding("utf8");
          }
          ffmpegProc.on("error", function(err2) {
            endCB(err2);
          });
          var exitError = null;
          function handleExit(err2) {
            if (err2) {
              exitError = err2;
            }
            if (processExited && (stdoutClosed || !options.captureStdout) && stderrClosed) {
              endCB(exitError, stdoutRing, stderrRing);
            }
          }
          var processExited = false;
          ffmpegProc.on("exit", function(code, signal) {
            processExited = true;
            if (signal) {
              handleExit(new Error("ffmpeg was killed with signal " + signal));
            } else if (code) {
              handleExit(new Error("ffmpeg exited with code " + code));
            } else {
              handleExit();
            }
          });
          if (options.captureStdout) {
            ffmpegProc.stdout.on("data", function(data) {
              stdoutRing.append(data);
            });
            ffmpegProc.stdout.on("close", function() {
              stdoutRing.close();
              stdoutClosed = true;
              handleExit();
            });
          }
          ffmpegProc.stderr.on("data", function(data) {
            stderrRing.append(data);
          });
          ffmpegProc.stderr.on("close", function() {
            stderrRing.close();
            stderrClosed = true;
            handleExit();
          });
          processCB(ffmpegProc, stdoutRing, stderrRing);
        });
      };
      proto._getArguments = function() {
        var complexFilters = this._complexFilters.get();
        var fileOutput = this._outputs.some(function(output) {
          return output.isFile;
        });
        return [].concat(
          // Inputs and input options
          this._inputs.reduce(function(args, input) {
            var source2 = typeof input.source === "string" ? input.source : "pipe:0";
            return args.concat(
              input.options.get(),
              ["-i", source2]
            );
          }, []),
          // Global options
          this._global.get(),
          // Overwrite if we have file outputs
          fileOutput ? ["-y"] : [],
          // Complex filters
          complexFilters,
          // Outputs, filters and output options
          this._outputs.reduce(function(args, output) {
            var sizeFilters = utils.makeFilterStrings(output.sizeFilters.get());
            var audioFilters = output.audioFilters.get();
            var videoFilters = output.videoFilters.get().concat(sizeFilters);
            var outputArg;
            if (!output.target) {
              outputArg = [];
            } else if (typeof output.target === "string") {
              outputArg = [output.target];
            } else {
              outputArg = ["pipe:1"];
            }
            return args.concat(
              output.audio.get(),
              audioFilters.length ? ["-filter:a", audioFilters.join(",")] : [],
              output.video.get(),
              videoFilters.length ? ["-filter:v", videoFilters.join(",")] : [],
              output.options.get(),
              outputArg
            );
          }, [])
        );
      };
      proto._prepare = function(callback, readMetadata) {
        var self2 = this;
        async.waterfall([
          // Check codecs and formats
          function(cb) {
            self2._checkCapabilities(cb);
          },
          // Read metadata if required
          function(cb) {
            if (!readMetadata) {
              return cb();
            }
            self2.ffprobe(0, function(err, data) {
              if (!err) {
                self2._ffprobeData = data;
              }
              cb();
            });
          },
          // Check for flvtool2/flvmeta if necessary
          function(cb) {
            var flvmeta = self2._outputs.some(function(output) {
              if (output.flags.flvmeta && !output.isFile) {
                self2.logger.warn("Updating flv metadata is only supported for files");
                output.flags.flvmeta = false;
              }
              return output.flags.flvmeta;
            });
            if (flvmeta) {
              self2._getFlvtoolPath(function(err) {
                cb(err);
              });
            } else {
              cb();
            }
          },
          // Build argument list
          function(cb) {
            var args;
            try {
              args = self2._getArguments();
            } catch (e) {
              return cb(e);
            }
            cb(null, args);
          },
          // Add "-strict experimental" option where needed
          function(args, cb) {
            self2.availableEncoders(function(err, encoders) {
              for (var i = 0; i < args.length; i++) {
                if (args[i] === "-acodec" || args[i] === "-vcodec") {
                  i++;
                  if (args[i] in encoders && encoders[args[i]].experimental) {
                    args.splice(i + 1, 0, "-strict", "experimental");
                    i += 2;
                  }
                }
              }
              cb(null, args);
            });
          }
        ], callback);
        if (!readMetadata) {
          if (this.listeners("progress").length > 0) {
            runFfprobe(this);
          } else {
            this.once("newListener", function(event) {
              if (event === "progress") {
                runFfprobe(this);
              }
            });
          }
        }
      };
      proto.exec = proto.execute = proto.run = function() {
        var self2 = this;
        var outputPresent = this._outputs.some(function(output) {
          return "target" in output;
        });
        if (!outputPresent) {
          throw new Error("No output specified");
        }
        var outputStream = this._outputs.filter(function(output) {
          return typeof output.target !== "string";
        })[0];
        var inputStream = this._inputs.filter(function(input) {
          return typeof input.source !== "string";
        })[0];
        var ended = false;
        function emitEnd(err, stdout, stderr) {
          if (!ended) {
            ended = true;
            if (err) {
              self2.emit("error", err, stdout, stderr);
            } else {
              self2.emit("end", stdout, stderr);
            }
          }
        }
        self2._prepare(function(err, args) {
          if (err) {
            return emitEnd(err);
          }
          self2._spawnFfmpeg(
            args,
            {
              captureStdout: !outputStream,
              niceness: self2.options.niceness,
              cwd: self2.options.cwd,
              windowsHide: true
            },
            function processCB(ffmpegProc, stdoutRing, stderrRing) {
              self2.ffmpegProc = ffmpegProc;
              self2.emit("start", "ffmpeg " + args.join(" "));
              if (inputStream) {
                inputStream.source.on("error", function(err2) {
                  var reportingErr = new Error("Input stream error: " + err2.message);
                  reportingErr.inputStreamError = err2;
                  emitEnd(reportingErr);
                  ffmpegProc.kill();
                });
                inputStream.source.resume();
                inputStream.source.pipe(ffmpegProc.stdin);
                ffmpegProc.stdin.on("error", function() {
                });
              }
              if (self2.options.timeout) {
                self2.processTimer = setTimeout(function() {
                  var msg = "process ran into a timeout (" + self2.options.timeout + "s)";
                  emitEnd(new Error(msg), stdoutRing.get(), stderrRing.get());
                  ffmpegProc.kill();
                }, self2.options.timeout * 1e3);
              }
              if (outputStream) {
                ffmpegProc.stdout.pipe(outputStream.target, outputStream.pipeopts);
                outputStream.target.on("close", function() {
                  self2.logger.debug("Output stream closed, scheduling kill for ffmpeg process");
                  setTimeout(function() {
                    emitEnd(new Error("Output stream closed"));
                    ffmpegProc.kill();
                  }, 20);
                });
                outputStream.target.on("error", function(err2) {
                  self2.logger.debug("Output stream error, killing ffmpeg process");
                  var reportingErr = new Error("Output stream error: " + err2.message);
                  reportingErr.outputStreamError = err2;
                  emitEnd(reportingErr, stdoutRing.get(), stderrRing.get());
                  ffmpegProc.kill("SIGKILL");
                });
              }
              if (stderrRing) {
                if (self2.listeners("stderr").length) {
                  stderrRing.callback(function(line) {
                    self2.emit("stderr", line);
                  });
                }
                if (self2.listeners("codecData").length) {
                  var codecDataSent = false;
                  var codecObject = {};
                  stderrRing.callback(function(line) {
                    if (!codecDataSent)
                      codecDataSent = utils.extractCodecData(self2, line, codecObject);
                  });
                }
                if (self2.listeners("progress").length) {
                  stderrRing.callback(function(line) {
                    utils.extractProgress(self2, line);
                  });
                }
              }
            },
            function endCB(err2, stdoutRing, stderrRing) {
              clearTimeout(self2.processTimer);
              delete self2.ffmpegProc;
              if (err2) {
                if (err2.message.match(/ffmpeg exited with code/)) {
                  err2.message += ": " + utils.extractError(stderrRing.get());
                }
                emitEnd(err2, stdoutRing.get(), stderrRing.get());
              } else {
                var flvmeta = self2._outputs.filter(function(output) {
                  return output.flags.flvmeta;
                });
                if (flvmeta.length) {
                  self2._getFlvtoolPath(function(err3, flvtool) {
                    if (err3) {
                      return emitEnd(err3);
                    }
                    async.each(
                      flvmeta,
                      function(output, cb) {
                        spawn(flvtool, ["-U", output.target], { windowsHide: true }).on("error", function(err4) {
                          cb(new Error("Error running " + flvtool + " on " + output.target + ": " + err4.message));
                        }).on("exit", function(code, signal) {
                          if (code !== 0 || signal) {
                            cb(
                              new Error(flvtool + " " + (signal ? "received signal " + signal : "exited with code " + code)) + " when running on " + output.target
                            );
                          } else {
                            cb();
                          }
                        });
                      },
                      function(err4) {
                        if (err4) {
                          emitEnd(err4);
                        } else {
                          emitEnd(null, stdoutRing.get(), stderrRing.get());
                        }
                      }
                    );
                  });
                } else {
                  emitEnd(null, stdoutRing.get(), stderrRing.get());
                }
              }
            }
          );
        });
        return this;
      };
      proto.renice = function(niceness) {
        if (!utils.isWindows) {
          niceness = niceness || 0;
          if (niceness < -20 || niceness > 20) {
            this.logger.warn("Invalid niceness value: " + niceness + ", must be between -20 and 20");
          }
          niceness = Math.min(20, Math.max(-20, niceness));
          this.options.niceness = niceness;
          if (this.ffmpegProc) {
            var logger = this.logger;
            var pid = this.ffmpegProc.pid;
            var renice = spawn("renice", [niceness, "-p", pid], { windowsHide: true });
            renice.on("error", function(err) {
              logger.warn("could not renice process " + pid + ": " + err.message);
            });
            renice.on("exit", function(code, signal) {
              if (signal) {
                logger.warn("could not renice process " + pid + ": renice was killed by signal " + signal);
              } else if (code) {
                logger.warn("could not renice process " + pid + ": renice exited with " + code);
              } else {
                logger.info("successfully reniced process " + pid + " to " + niceness + " niceness");
              }
            });
          }
        }
        return this;
      };
      proto.kill = function(signal) {
        if (!this.ffmpegProc) {
          this.logger.warn("No running ffmpeg process, cannot send signal");
        } else {
          this.ffmpegProc.kill(signal || "SIGKILL");
        }
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/capabilities.js
var require_capabilities = __commonJS({
  "node_modules/fluent-ffmpeg/lib/capabilities.js"(exports2, module2) {
    "use strict";
    var fs15 = require("fs");
    var path10 = require("path");
    var async = require_async();
    var utils = require_utils();
    var avCodecRegexp = /^\s*([D ])([E ])([VAS])([S ])([D ])([T ]) ([^ ]+) +(.*)$/;
    var ffCodecRegexp = /^\s*([D\.])([E\.])([VAS])([I\.])([L\.])([S\.]) ([^ ]+) +(.*)$/;
    var ffEncodersRegexp = /\(encoders:([^\)]+)\)/;
    var ffDecodersRegexp = /\(decoders:([^\)]+)\)/;
    var encodersRegexp = /^\s*([VAS\.])([F\.])([S\.])([X\.])([B\.])([D\.]) ([^ ]+) +(.*)$/;
    var formatRegexp = /^\s*([D ])([E ])\s+([^ ]+)\s+(.*)$/;
    var lineBreakRegexp = /\r\n|\r|\n/;
    var filterRegexp = /^(?: [T\.][S\.][C\.] )?([^ ]+) +(AA?|VV?|\|)->(AA?|VV?|\|) +(.*)$/;
    var cache = {};
    module2.exports = function(proto) {
      proto.setFfmpegPath = function(ffmpegPath3) {
        cache.ffmpegPath = ffmpegPath3;
        return this;
      };
      proto.setFfprobePath = function(ffprobePath2) {
        cache.ffprobePath = ffprobePath2;
        return this;
      };
      proto.setFlvtoolPath = function(flvtool) {
        cache.flvtoolPath = flvtool;
        return this;
      };
      proto._forgetPaths = function() {
        delete cache.ffmpegPath;
        delete cache.ffprobePath;
        delete cache.flvtoolPath;
      };
      proto._getFfmpegPath = function(callback) {
        if ("ffmpegPath" in cache) {
          return callback(null, cache.ffmpegPath);
        }
        async.waterfall([
          // Try FFMPEG_PATH
          function(cb) {
            if (process.env.FFMPEG_PATH) {
              fs15.exists(process.env.FFMPEG_PATH, function(exists) {
                if (exists) {
                  cb(null, process.env.FFMPEG_PATH);
                } else {
                  cb(null, "");
                }
              });
            } else {
              cb(null, "");
            }
          },
          // Search in the PATH
          function(ffmpeg, cb) {
            if (ffmpeg.length) {
              return cb(null, ffmpeg);
            }
            utils.which("ffmpeg", function(err, ffmpeg2) {
              cb(err, ffmpeg2);
            });
          }
        ], function(err, ffmpeg) {
          if (err) {
            callback(err);
          } else {
            callback(null, cache.ffmpegPath = ffmpeg || "");
          }
        });
      };
      proto._getFfprobePath = function(callback) {
        var self2 = this;
        if ("ffprobePath" in cache) {
          return callback(null, cache.ffprobePath);
        }
        async.waterfall([
          // Try FFPROBE_PATH
          function(cb) {
            if (process.env.FFPROBE_PATH) {
              fs15.exists(process.env.FFPROBE_PATH, function(exists) {
                cb(null, exists ? process.env.FFPROBE_PATH : "");
              });
            } else {
              cb(null, "");
            }
          },
          // Search in the PATH
          function(ffprobe2, cb) {
            if (ffprobe2.length) {
              return cb(null, ffprobe2);
            }
            utils.which("ffprobe", function(err, ffprobe3) {
              cb(err, ffprobe3);
            });
          },
          // Search in the same directory as ffmpeg
          function(ffprobe2, cb) {
            if (ffprobe2.length) {
              return cb(null, ffprobe2);
            }
            self2._getFfmpegPath(function(err, ffmpeg) {
              if (err) {
                cb(err);
              } else if (ffmpeg.length) {
                var name = utils.isWindows ? "ffprobe.exe" : "ffprobe";
                var ffprobe3 = path10.join(path10.dirname(ffmpeg), name);
                fs15.exists(ffprobe3, function(exists) {
                  cb(null, exists ? ffprobe3 : "");
                });
              } else {
                cb(null, "");
              }
            });
          }
        ], function(err, ffprobe2) {
          if (err) {
            callback(err);
          } else {
            callback(null, cache.ffprobePath = ffprobe2 || "");
          }
        });
      };
      proto._getFlvtoolPath = function(callback) {
        if ("flvtoolPath" in cache) {
          return callback(null, cache.flvtoolPath);
        }
        async.waterfall([
          // Try FLVMETA_PATH
          function(cb) {
            if (process.env.FLVMETA_PATH) {
              fs15.exists(process.env.FLVMETA_PATH, function(exists) {
                cb(null, exists ? process.env.FLVMETA_PATH : "");
              });
            } else {
              cb(null, "");
            }
          },
          // Try FLVTOOL2_PATH
          function(flvtool, cb) {
            if (flvtool.length) {
              return cb(null, flvtool);
            }
            if (process.env.FLVTOOL2_PATH) {
              fs15.exists(process.env.FLVTOOL2_PATH, function(exists) {
                cb(null, exists ? process.env.FLVTOOL2_PATH : "");
              });
            } else {
              cb(null, "");
            }
          },
          // Search for flvmeta in the PATH
          function(flvtool, cb) {
            if (flvtool.length) {
              return cb(null, flvtool);
            }
            utils.which("flvmeta", function(err, flvmeta) {
              cb(err, flvmeta);
            });
          },
          // Search for flvtool2 in the PATH
          function(flvtool, cb) {
            if (flvtool.length) {
              return cb(null, flvtool);
            }
            utils.which("flvtool2", function(err, flvtool2) {
              cb(err, flvtool2);
            });
          }
        ], function(err, flvtool) {
          if (err) {
            callback(err);
          } else {
            callback(null, cache.flvtoolPath = flvtool || "");
          }
        });
      };
      proto.availableFilters = proto.getAvailableFilters = function(callback) {
        if ("filters" in cache) {
          return callback(null, cache.filters);
        }
        this._spawnFfmpeg(["-filters"], { captureStdout: true, stdoutLines: 0 }, function(err, stdoutRing) {
          if (err) {
            return callback(err);
          }
          var stdout = stdoutRing.get();
          var lines = stdout.split("\n");
          var data = {};
          var types = { A: "audio", V: "video", "|": "none" };
          lines.forEach(function(line) {
            var match = line.match(filterRegexp);
            if (match) {
              data[match[1]] = {
                description: match[4],
                input: types[match[2].charAt(0)],
                multipleInputs: match[2].length > 1,
                output: types[match[3].charAt(0)],
                multipleOutputs: match[3].length > 1
              };
            }
          });
          callback(null, cache.filters = data);
        });
      };
      proto.availableCodecs = proto.getAvailableCodecs = function(callback) {
        if ("codecs" in cache) {
          return callback(null, cache.codecs);
        }
        this._spawnFfmpeg(["-codecs"], { captureStdout: true, stdoutLines: 0 }, function(err, stdoutRing) {
          if (err) {
            return callback(err);
          }
          var stdout = stdoutRing.get();
          var lines = stdout.split(lineBreakRegexp);
          var data = {};
          lines.forEach(function(line) {
            var match = line.match(avCodecRegexp);
            if (match && match[7] !== "=") {
              data[match[7]] = {
                type: { "V": "video", "A": "audio", "S": "subtitle" }[match[3]],
                description: match[8],
                canDecode: match[1] === "D",
                canEncode: match[2] === "E",
                drawHorizBand: match[4] === "S",
                directRendering: match[5] === "D",
                weirdFrameTruncation: match[6] === "T"
              };
            }
            match = line.match(ffCodecRegexp);
            if (match && match[7] !== "=") {
              var codecData = data[match[7]] = {
                type: { "V": "video", "A": "audio", "S": "subtitle" }[match[3]],
                description: match[8],
                canDecode: match[1] === "D",
                canEncode: match[2] === "E",
                intraFrameOnly: match[4] === "I",
                isLossy: match[5] === "L",
                isLossless: match[6] === "S"
              };
              var encoders = codecData.description.match(ffEncodersRegexp);
              encoders = encoders ? encoders[1].trim().split(" ") : [];
              var decoders = codecData.description.match(ffDecodersRegexp);
              decoders = decoders ? decoders[1].trim().split(" ") : [];
              if (encoders.length || decoders.length) {
                var coderData = {};
                utils.copy(codecData, coderData);
                delete coderData.canEncode;
                delete coderData.canDecode;
                encoders.forEach(function(name) {
                  data[name] = {};
                  utils.copy(coderData, data[name]);
                  data[name].canEncode = true;
                });
                decoders.forEach(function(name) {
                  if (name in data) {
                    data[name].canDecode = true;
                  } else {
                    data[name] = {};
                    utils.copy(coderData, data[name]);
                    data[name].canDecode = true;
                  }
                });
              }
            }
          });
          callback(null, cache.codecs = data);
        });
      };
      proto.availableEncoders = proto.getAvailableEncoders = function(callback) {
        if ("encoders" in cache) {
          return callback(null, cache.encoders);
        }
        this._spawnFfmpeg(["-encoders"], { captureStdout: true, stdoutLines: 0 }, function(err, stdoutRing) {
          if (err) {
            return callback(err);
          }
          var stdout = stdoutRing.get();
          var lines = stdout.split(lineBreakRegexp);
          var data = {};
          lines.forEach(function(line) {
            var match = line.match(encodersRegexp);
            if (match && match[7] !== "=") {
              data[match[7]] = {
                type: { "V": "video", "A": "audio", "S": "subtitle" }[match[1]],
                description: match[8],
                frameMT: match[2] === "F",
                sliceMT: match[3] === "S",
                experimental: match[4] === "X",
                drawHorizBand: match[5] === "B",
                directRendering: match[6] === "D"
              };
            }
          });
          callback(null, cache.encoders = data);
        });
      };
      proto.availableFormats = proto.getAvailableFormats = function(callback) {
        if ("formats" in cache) {
          return callback(null, cache.formats);
        }
        this._spawnFfmpeg(["-formats"], { captureStdout: true, stdoutLines: 0 }, function(err, stdoutRing) {
          if (err) {
            return callback(err);
          }
          var stdout = stdoutRing.get();
          var lines = stdout.split(lineBreakRegexp);
          var data = {};
          lines.forEach(function(line) {
            var match = line.match(formatRegexp);
            if (match) {
              match[3].split(",").forEach(function(format) {
                if (!(format in data)) {
                  data[format] = {
                    description: match[4],
                    canDemux: false,
                    canMux: false
                  };
                }
                if (match[1] === "D") {
                  data[format].canDemux = true;
                }
                if (match[2] === "E") {
                  data[format].canMux = true;
                }
              });
            }
          });
          callback(null, cache.formats = data);
        });
      };
      proto._checkCapabilities = function(callback) {
        var self2 = this;
        async.waterfall([
          // Get available formats
          function(cb) {
            self2.availableFormats(cb);
          },
          // Check whether specified formats are available
          function(formats, cb) {
            var unavailable;
            unavailable = self2._outputs.reduce(function(fmts, output) {
              var format = output.options.find("-f", 1);
              if (format) {
                if (!(format[0] in formats) || !formats[format[0]].canMux) {
                  fmts.push(format);
                }
              }
              return fmts;
            }, []);
            if (unavailable.length === 1) {
              return cb(new Error("Output format " + unavailable[0] + " is not available"));
            } else if (unavailable.length > 1) {
              return cb(new Error("Output formats " + unavailable.join(", ") + " are not available"));
            }
            unavailable = self2._inputs.reduce(function(fmts, input) {
              var format = input.options.find("-f", 1);
              if (format) {
                if (!(format[0] in formats) || !formats[format[0]].canDemux) {
                  fmts.push(format[0]);
                }
              }
              return fmts;
            }, []);
            if (unavailable.length === 1) {
              return cb(new Error("Input format " + unavailable[0] + " is not available"));
            } else if (unavailable.length > 1) {
              return cb(new Error("Input formats " + unavailable.join(", ") + " are not available"));
            }
            cb();
          },
          // Get available codecs
          function(cb) {
            self2.availableEncoders(cb);
          },
          // Check whether specified codecs are available and add strict experimental options if needed
          function(encoders, cb) {
            var unavailable;
            unavailable = self2._outputs.reduce(function(cdcs, output) {
              var acodec = output.audio.find("-acodec", 1);
              if (acodec && acodec[0] !== "copy") {
                if (!(acodec[0] in encoders) || encoders[acodec[0]].type !== "audio") {
                  cdcs.push(acodec[0]);
                }
              }
              return cdcs;
            }, []);
            if (unavailable.length === 1) {
              return cb(new Error("Audio codec " + unavailable[0] + " is not available"));
            } else if (unavailable.length > 1) {
              return cb(new Error("Audio codecs " + unavailable.join(", ") + " are not available"));
            }
            unavailable = self2._outputs.reduce(function(cdcs, output) {
              var vcodec = output.video.find("-vcodec", 1);
              if (vcodec && vcodec[0] !== "copy") {
                if (!(vcodec[0] in encoders) || encoders[vcodec[0]].type !== "video") {
                  cdcs.push(vcodec[0]);
                }
              }
              return cdcs;
            }, []);
            if (unavailable.length === 1) {
              return cb(new Error("Video codec " + unavailable[0] + " is not available"));
            } else if (unavailable.length > 1) {
              return cb(new Error("Video codecs " + unavailable.join(", ") + " are not available"));
            }
            cb();
          }
        ], callback);
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/ffprobe.js
var require_ffprobe = __commonJS({
  "node_modules/fluent-ffmpeg/lib/ffprobe.js"(exports2, module2) {
    "use strict";
    var spawn = require("child_process").spawn;
    function legacyTag(key) {
      return key.match(/^TAG:/);
    }
    function legacyDisposition(key) {
      return key.match(/^DISPOSITION:/);
    }
    function parseFfprobeOutput(out) {
      var lines = out.split(/\r\n|\r|\n/);
      lines = lines.filter(function(line2) {
        return line2.length > 0;
      });
      var data = {
        streams: [],
        format: {},
        chapters: []
      };
      function parseBlock(name) {
        var data2 = {};
        var line2 = lines.shift();
        while (typeof line2 !== "undefined") {
          if (line2.toLowerCase() == "[/" + name + "]") {
            return data2;
          } else if (line2.match(/^\[/)) {
            line2 = lines.shift();
            continue;
          }
          var kv = line2.match(/^([^=]+)=(.*)$/);
          if (kv) {
            if (!kv[1].match(/^TAG:/) && kv[2].match(/^[0-9]+(\.[0-9]+)?$/)) {
              data2[kv[1]] = Number(kv[2]);
            } else {
              data2[kv[1]] = kv[2];
            }
          }
          line2 = lines.shift();
        }
        return data2;
      }
      var line = lines.shift();
      while (typeof line !== "undefined") {
        if (line.match(/^\[stream/i)) {
          var stream2 = parseBlock("stream");
          data.streams.push(stream2);
        } else if (line.match(/^\[chapter/i)) {
          var chapter = parseBlock("chapter");
          data.chapters.push(chapter);
        } else if (line.toLowerCase() === "[format]") {
          data.format = parseBlock("format");
        }
        line = lines.shift();
      }
      return data;
    }
    module2.exports = function(proto) {
      proto.ffprobe = function() {
        var input, index = null, options = [], callback;
        var callback = arguments[arguments.length - 1];
        var ended = false;
        function handleCallback(err, data) {
          if (!ended) {
            ended = true;
            callback(err, data);
          }
        }
        ;
        switch (arguments.length) {
          case 3:
            index = arguments[0];
            options = arguments[1];
            break;
          case 2:
            if (typeof arguments[0] === "number") {
              index = arguments[0];
            } else if (Array.isArray(arguments[0])) {
              options = arguments[0];
            }
            break;
        }
        if (index === null) {
          if (!this._currentInput) {
            return handleCallback(new Error("No input specified"));
          }
          input = this._currentInput;
        } else {
          input = this._inputs[index];
          if (!input) {
            return handleCallback(new Error("Invalid input index"));
          }
        }
        this._getFfprobePath(function(err, path10) {
          if (err) {
            return handleCallback(err);
          } else if (!path10) {
            return handleCallback(new Error("Cannot find ffprobe"));
          }
          var stdout = "";
          var stdoutClosed = false;
          var stderr = "";
          var stderrClosed = false;
          var src = input.isStream ? "pipe:0" : input.source;
          var ffprobe2 = spawn(path10, ["-show_streams", "-show_format"].concat(options, src), { windowsHide: true });
          if (input.isStream) {
            ffprobe2.stdin.on("error", function(err2) {
              if (["ECONNRESET", "EPIPE", "EOF"].indexOf(err2.code) >= 0) {
                return;
              }
              handleCallback(err2);
            });
            ffprobe2.stdin.on("close", function() {
              input.source.pause();
              input.source.unpipe(ffprobe2.stdin);
            });
            input.source.pipe(ffprobe2.stdin);
          }
          ffprobe2.on("error", callback);
          var exitError = null;
          function handleExit(err2) {
            if (err2) {
              exitError = err2;
            }
            if (processExited && stdoutClosed && stderrClosed) {
              if (exitError) {
                if (stderr) {
                  exitError.message += "\n" + stderr;
                }
                return handleCallback(exitError);
              }
              var data = parseFfprobeOutput(stdout);
              [data.format].concat(data.streams).forEach(function(target) {
                if (target) {
                  var legacyTagKeys = Object.keys(target).filter(legacyTag);
                  if (legacyTagKeys.length) {
                    target.tags = target.tags || {};
                    legacyTagKeys.forEach(function(tagKey) {
                      target.tags[tagKey.substr(4)] = target[tagKey];
                      delete target[tagKey];
                    });
                  }
                  var legacyDispositionKeys = Object.keys(target).filter(legacyDisposition);
                  if (legacyDispositionKeys.length) {
                    target.disposition = target.disposition || {};
                    legacyDispositionKeys.forEach(function(dispositionKey) {
                      target.disposition[dispositionKey.substr(12)] = target[dispositionKey];
                      delete target[dispositionKey];
                    });
                  }
                }
              });
              handleCallback(null, data);
            }
          }
          var processExited = false;
          ffprobe2.on("exit", function(code, signal) {
            processExited = true;
            if (code) {
              handleExit(new Error("ffprobe exited with code " + code));
            } else if (signal) {
              handleExit(new Error("ffprobe was killed with signal " + signal));
            } else {
              handleExit();
            }
          });
          ffprobe2.stdout.on("data", function(data) {
            stdout += data;
          });
          ffprobe2.stdout.on("close", function() {
            stdoutClosed = true;
            handleExit();
          });
          ffprobe2.stderr.on("data", function(data) {
            stderr += data;
          });
          ffprobe2.stderr.on("close", function() {
            stderrClosed = true;
            handleExit();
          });
        });
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/recipes.js
var require_recipes = __commonJS({
  "node_modules/fluent-ffmpeg/lib/recipes.js"(exports2, module2) {
    "use strict";
    var fs15 = require("fs");
    var path10 = require("path");
    var PassThrough = require("stream").PassThrough;
    var async = require_async();
    var utils = require_utils();
    module2.exports = function recipes(proto) {
      proto.saveToFile = proto.save = function(output) {
        this.output(output).run();
        return this;
      };
      proto.writeToStream = proto.pipe = proto.stream = function(stream2, options) {
        if (stream2 && !("writable" in stream2)) {
          options = stream2;
          stream2 = void 0;
        }
        if (!stream2) {
          if (process.version.match(/v0\.8\./)) {
            throw new Error("PassThrough stream is not supported on node v0.8");
          }
          stream2 = new PassThrough();
        }
        this.output(stream2, options).run();
        return stream2;
      };
      proto.takeScreenshots = proto.thumbnail = proto.thumbnails = proto.screenshot = proto.screenshots = function(config, folder) {
        var self2 = this;
        var source2 = this._currentInput.source;
        config = config || { count: 1 };
        if (typeof config === "number") {
          config = {
            count: config
          };
        }
        if (!("folder" in config)) {
          config.folder = folder || ".";
        }
        if ("timestamps" in config) {
          config.timemarks = config.timestamps;
        }
        if (!("timemarks" in config)) {
          if (!config.count) {
            throw new Error("Cannot take screenshots: neither a count nor a timemark list are specified");
          }
          var interval = 100 / (1 + config.count);
          config.timemarks = [];
          for (var i = 0; i < config.count; i++) {
            config.timemarks.push(interval * (i + 1) + "%");
          }
        }
        if ("size" in config) {
          var fixedSize = config.size.match(/^(\d+)x(\d+)$/);
          var fixedWidth = config.size.match(/^(\d+)x\?$/);
          var fixedHeight = config.size.match(/^\?x(\d+)$/);
          var percentSize = config.size.match(/^(\d+)%$/);
          if (!fixedSize && !fixedWidth && !fixedHeight && !percentSize) {
            throw new Error("Invalid size parameter: " + config.size);
          }
        }
        var metadata;
        function getMetadata(cb) {
          if (metadata) {
            cb(null, metadata);
          } else {
            self2.ffprobe(function(err, meta) {
              metadata = meta;
              cb(err, meta);
            });
          }
        }
        async.waterfall([
          // Compute percent timemarks if any
          function computeTimemarks(next) {
            if (config.timemarks.some(function(t) {
              return ("" + t).match(/^[\d.]+%$/);
            })) {
              if (typeof source2 !== "string") {
                return next(new Error("Cannot compute screenshot timemarks with an input stream, please specify fixed timemarks"));
              }
              getMetadata(function(err, meta) {
                if (err) {
                  next(err);
                } else {
                  var vstream = meta.streams.reduce(function(biggest, stream2) {
                    if (stream2.codec_type === "video" && stream2.width * stream2.height > biggest.width * biggest.height) {
                      return stream2;
                    } else {
                      return biggest;
                    }
                  }, { width: 0, height: 0 });
                  if (vstream.width === 0) {
                    return next(new Error("No video stream in input, cannot take screenshots"));
                  }
                  var duration = Number(vstream.duration);
                  if (isNaN(duration)) {
                    duration = Number(meta.format.duration);
                  }
                  if (isNaN(duration)) {
                    return next(new Error("Could not get input duration, please specify fixed timemarks"));
                  }
                  config.timemarks = config.timemarks.map(function(mark) {
                    if (("" + mark).match(/^([\d.]+)%$/)) {
                      return duration * parseFloat(mark) / 100;
                    } else {
                      return mark;
                    }
                  });
                  next();
                }
              });
            } else {
              next();
            }
          },
          // Turn all timemarks into numbers and sort them
          function normalizeTimemarks(next) {
            config.timemarks = config.timemarks.map(function(mark) {
              return utils.timemarkToSeconds(mark);
            }).sort(function(a, b) {
              return a - b;
            });
            next();
          },
          // Add '_%i' to pattern when requesting multiple screenshots and no variable token is present
          function fixPattern(next) {
            var pattern = config.filename || "tn.png";
            if (pattern.indexOf(".") === -1) {
              pattern += ".png";
            }
            if (config.timemarks.length > 1 && !pattern.match(/%(s|0*i)/)) {
              var ext = path10.extname(pattern);
              pattern = path10.join(path10.dirname(pattern), path10.basename(pattern, ext) + "_%i" + ext);
            }
            next(null, pattern);
          },
          // Replace filename tokens (%f, %b) in pattern
          function replaceFilenameTokens(pattern, next) {
            if (pattern.match(/%[bf]/)) {
              if (typeof source2 !== "string") {
                return next(new Error("Cannot replace %f or %b when using an input stream"));
              }
              pattern = pattern.replace(/%f/g, path10.basename(source2)).replace(/%b/g, path10.basename(source2, path10.extname(source2)));
            }
            next(null, pattern);
          },
          // Compute size if needed
          function getSize(pattern, next) {
            if (pattern.match(/%[whr]/)) {
              if (fixedSize) {
                return next(null, pattern, fixedSize[1], fixedSize[2]);
              }
              getMetadata(function(err, meta) {
                if (err) {
                  return next(new Error("Could not determine video resolution to replace %w, %h or %r"));
                }
                var vstream = meta.streams.reduce(function(biggest, stream2) {
                  if (stream2.codec_type === "video" && stream2.width * stream2.height > biggest.width * biggest.height) {
                    return stream2;
                  } else {
                    return biggest;
                  }
                }, { width: 0, height: 0 });
                if (vstream.width === 0) {
                  return next(new Error("No video stream in input, cannot replace %w, %h or %r"));
                }
                var width = vstream.width;
                var height = vstream.height;
                if (fixedWidth) {
                  height = height * Number(fixedWidth[1]) / width;
                  width = Number(fixedWidth[1]);
                } else if (fixedHeight) {
                  width = width * Number(fixedHeight[1]) / height;
                  height = Number(fixedHeight[1]);
                } else if (percentSize) {
                  width = width * Number(percentSize[1]) / 100;
                  height = height * Number(percentSize[1]) / 100;
                }
                next(null, pattern, Math.round(width / 2) * 2, Math.round(height / 2) * 2);
              });
            } else {
              next(null, pattern, -1, -1);
            }
          },
          // Replace size tokens (%w, %h, %r) in pattern
          function replaceSizeTokens(pattern, width, height, next) {
            pattern = pattern.replace(/%r/g, "%wx%h").replace(/%w/g, width).replace(/%h/g, height);
            next(null, pattern);
          },
          // Replace variable tokens in pattern (%s, %i) and generate filename list
          function replaceVariableTokens(pattern, next) {
            var filenames = config.timemarks.map(function(t, i2) {
              return pattern.replace(/%s/g, utils.timemarkToSeconds(t)).replace(/%(0*)i/g, function(match, padding) {
                var idx = "" + (i2 + 1);
                return padding.substr(0, Math.max(0, padding.length + 1 - idx.length)) + idx;
              });
            });
            self2.emit("filenames", filenames);
            next(null, filenames);
          },
          // Create output directory
          function createDirectory(filenames, next) {
            fs15.exists(config.folder, function(exists) {
              if (!exists) {
                fs15.mkdir(config.folder, function(err) {
                  if (err) {
                    next(err);
                  } else {
                    next(null, filenames);
                  }
                });
              } else {
                next(null, filenames);
              }
            });
          }
        ], function runCommand(err, filenames) {
          if (err) {
            return self2.emit("error", err);
          }
          var count = config.timemarks.length;
          var split;
          var filters = [split = {
            filter: "split",
            options: count,
            outputs: []
          }];
          if ("size" in config) {
            self2.size(config.size);
            var sizeFilters = self2._currentOutput.sizeFilters.get().map(function(f, i3) {
              if (i3 > 0) {
                f.inputs = "size" + (i3 - 1);
              }
              f.outputs = "size" + i3;
              return f;
            });
            split.inputs = "size" + (sizeFilters.length - 1);
            filters = sizeFilters.concat(filters);
            self2._currentOutput.sizeFilters.clear();
          }
          var first = 0;
          for (var i2 = 0; i2 < count; i2++) {
            var stream2 = "screen" + i2;
            split.outputs.push(stream2);
            if (i2 === 0) {
              first = config.timemarks[i2];
              self2.seekInput(first);
            }
            self2.output(path10.join(config.folder, filenames[i2])).frames(1).map(stream2);
            if (i2 > 0) {
              self2.seek(config.timemarks[i2] - first);
            }
          }
          self2.complexFilter(filters);
          self2.run();
        });
        return this;
      };
      proto.mergeToFile = proto.concatenate = proto.concat = function(target, options) {
        var fileInput = this._inputs.filter(function(input) {
          return !input.isStream;
        })[0];
        var self2 = this;
        this.ffprobe(this._inputs.indexOf(fileInput), function(err, data) {
          if (err) {
            return self2.emit("error", err);
          }
          var hasAudioStreams = data.streams.some(function(stream2) {
            return stream2.codec_type === "audio";
          });
          var hasVideoStreams = data.streams.some(function(stream2) {
            return stream2.codec_type === "video";
          });
          self2.output(target, options).complexFilter({
            filter: "concat",
            options: {
              n: self2._inputs.length,
              v: hasVideoStreams ? 1 : 0,
              a: hasAudioStreams ? 1 : 0
            }
          }).run();
        });
        return this;
      };
    };
  }
});

// node_modules/fluent-ffmpeg/lib/fluent-ffmpeg.js
var require_fluent_ffmpeg = __commonJS({
  "node_modules/fluent-ffmpeg/lib/fluent-ffmpeg.js"(exports2, module2) {
    "use strict";
    var path10 = require("path");
    var util = require("util");
    var EventEmitter = require("events").EventEmitter;
    var utils = require_utils();
    function FfmpegCommand(input, options) {
      if (!(this instanceof FfmpegCommand)) {
        return new FfmpegCommand(input, options);
      }
      EventEmitter.call(this);
      if (typeof input === "object" && !("readable" in input)) {
        options = input;
      } else {
        options = options || {};
        options.source = input;
      }
      this._inputs = [];
      if (options.source) {
        this.input(options.source);
      }
      this._outputs = [];
      this.output();
      var self2 = this;
      ["_global", "_complexFilters"].forEach(function(prop) {
        self2[prop] = utils.args();
      });
      options.stdoutLines = "stdoutLines" in options ? options.stdoutLines : 100;
      options.presets = options.presets || options.preset || path10.join(__dirname, "presets");
      options.niceness = options.niceness || options.priority || 0;
      this.options = options;
      this.logger = options.logger || {
        debug: function() {
        },
        info: function() {
        },
        warn: function() {
        },
        error: function() {
        }
      };
    }
    util.inherits(FfmpegCommand, EventEmitter);
    module2.exports = FfmpegCommand;
    FfmpegCommand.prototype.clone = function() {
      var clone = new FfmpegCommand();
      var self2 = this;
      clone.options = this.options;
      clone.logger = this.logger;
      clone._inputs = this._inputs.map(function(input) {
        return {
          source: input.source,
          options: input.options.clone()
        };
      });
      if ("target" in this._outputs[0]) {
        clone._outputs = [];
        clone.output();
      } else {
        clone._outputs = [
          clone._currentOutput = {
            flags: {}
          }
        ];
        ["audio", "audioFilters", "video", "videoFilters", "sizeFilters", "options"].forEach(function(key) {
          clone._currentOutput[key] = self2._currentOutput[key].clone();
        });
        if (this._currentOutput.sizeData) {
          clone._currentOutput.sizeData = {};
          utils.copy(this._currentOutput.sizeData, clone._currentOutput.sizeData);
        }
        utils.copy(this._currentOutput.flags, clone._currentOutput.flags);
      }
      ["_global", "_complexFilters"].forEach(function(prop) {
        clone[prop] = self2[prop].clone();
      });
      return clone;
    };
    require_inputs()(FfmpegCommand.prototype);
    require_audio()(FfmpegCommand.prototype);
    require_video()(FfmpegCommand.prototype);
    require_videosize()(FfmpegCommand.prototype);
    require_output()(FfmpegCommand.prototype);
    require_custom()(FfmpegCommand.prototype);
    require_misc()(FfmpegCommand.prototype);
    require_processor()(FfmpegCommand.prototype);
    require_capabilities()(FfmpegCommand.prototype);
    FfmpegCommand.setFfmpegPath = function(path11) {
      new FfmpegCommand().setFfmpegPath(path11);
    };
    FfmpegCommand.setFfprobePath = function(path11) {
      new FfmpegCommand().setFfprobePath(path11);
    };
    FfmpegCommand.setFlvtoolPath = function(path11) {
      new FfmpegCommand().setFlvtoolPath(path11);
    };
    FfmpegCommand.availableFilters = FfmpegCommand.getAvailableFilters = function(callback) {
      new FfmpegCommand().availableFilters(callback);
    };
    FfmpegCommand.availableCodecs = FfmpegCommand.getAvailableCodecs = function(callback) {
      new FfmpegCommand().availableCodecs(callback);
    };
    FfmpegCommand.availableFormats = FfmpegCommand.getAvailableFormats = function(callback) {
      new FfmpegCommand().availableFormats(callback);
    };
    FfmpegCommand.availableEncoders = FfmpegCommand.getAvailableEncoders = function(callback) {
      new FfmpegCommand().availableEncoders(callback);
    };
    require_ffprobe()(FfmpegCommand.prototype);
    FfmpegCommand.ffprobe = function(file) {
      var instance = new FfmpegCommand(file);
      instance.ffprobe.apply(instance, Array.prototype.slice.call(arguments, 1));
    };
    require_recipes()(FfmpegCommand.prototype);
  }
});

// node_modules/fluent-ffmpeg/index.js
var require_fluent_ffmpeg2 = __commonJS({
  "node_modules/fluent-ffmpeg/index.js"(exports2, module2) {
    module2.exports = require_fluent_ffmpeg();
  }
});

// node_modules/node-zip/index.js
var require_node_zip = __commonJS({
  "node_modules/node-zip/index.js"(exports2) {
    var Promise2 = global.Promise || require("es6-promise");
    var zlib = require("zlib");
    var stream2 = require("stream");
    exports2.ZipFile = ZipFile;
    exports2.ZipEntry = ZipEntry;
    exports2.create = function(map) {
      var ret2 = new ZipFile();
      if (map && typeof map === "object") {
        for (var keys = Object.keys(map), i2 = 0, L = keys.length; i2 < L; i2++) {
          ret2.add(keys[i2], map[keys[i2]]);
        }
      }
      return ret2;
    };
    function ZipFile() {
    }
    ZipFile.prototype.add = function(name, buffer, options) {
      name = String(name);
      if (!/^[^/]+(?:\/[^\/]+)*/.test(name)) {
        throw new Error("Bad entry name: " + name);
      }
      addDirEntry(this, name);
      var entry = this[name] = new ZipEntry(name, options);
      entry.buffer = buffer;
      entry.originalSize = buffer.length;
      entry.crc32 = crc32(buffer);
      if (entry.noCompress) {
        entry.compressed = buffer;
      }
    };
    function addDirEntry(file, name) {
      var idx = name.lastIndexOf("/") + 1;
      if (!idx) return;
      var parent = name.substr(0, idx);
      if (parent in file) return;
      var entry = file[parent] = new ZipEntry(parent);
      entry.isDir = true;
      addDirEntry(file, parent.substr(0, idx - 1));
    }
    ZipFile.prototype.zip = function() {
      var self2 = this;
      var names = Object.keys(this);
      return Promise2.all(names.map(function(name) {
        try {
          return self2[name]._compress();
        } catch (e) {
          console.error(e.message, name, self2[name]);
          throw e;
        }
      })).then(function(zippedEntries) {
        var fileLen = 0;
        var nameBufs = [];
        for (var i2 = 0, L = names.length; i2 < L; i2++) {
          var nameBuf = nameBufs[i2] = new Buffer(names[i2]), zippedBuf = zippedEntries[i2];
          fileLen += (nameBuf.length << 1) + (zippedBuf ? zippedBuf.length : 0);
        }
        fileLen += L * 76 + 22;
        var dest = new Buffer(fileLen), offset = 0;
        for (i2 = 0; i2 < L; i2++) {
          var entry = self2[names[i2]];
          var options = entry.options;
          nameBuf = nameBufs[i2];
          zippedBuf = zippedEntries[i2];
          entry.offset = offset;
          offset = dest.writeUInt32BE(1347093252, offset, true);
          offset = dest.writeUInt32BE(0, offset, true);
          offset = dest.writeUInt16LE(entry.noCompress ? 0 : 8, offset, true);
          offset = dest.writeUInt32LE(0, offset, true);
          offset = dest.writeUInt32LE(entry.crc32, offset, true);
          offset = dest.writeUInt32LE(entry.isDir ? 0 : zippedBuf.length, offset, true);
          offset = dest.writeUInt32LE(entry.originalSize, offset, true);
          offset = dest.writeUInt16LE(nameBuf.length, offset, true);
          offset = dest.writeUInt16LE(0, offset, true);
          nameBuf.copy(dest, offset);
          offset += nameBuf.length;
          if (zippedBuf) {
            zippedBuf.copy(dest, offset);
            offset += zippedBuf.length;
          }
        }
        var directoryOffset = offset;
        for (i2 = 0; i2 < L; i2++) {
          entry = self2[names[i2]];
          options = entry.options;
          nameBuf = nameBufs[i2];
          zippedBuf = zippedEntries[i2];
          offset = dest.writeUInt32BE(1347092738, offset, true);
          offset = dest.writeUInt32BE(0, offset, true);
          offset = dest.writeUInt16LE(0, offset, true);
          offset = dest.writeUInt16LE(entry.noCompress ? 0 : 8, offset, true);
          offset = dest.writeUInt32LE(0, offset, true);
          offset = dest.writeUInt32LE(entry.crc32, offset, true);
          offset = dest.writeUInt32LE(zippedBuf ? zippedBuf.length : 0, offset, true);
          offset = dest.writeUInt32LE(entry.originalSize, offset, true);
          offset = dest.writeUInt16LE(nameBuf.length, offset, true);
          offset = dest.writeUInt32LE(0, offset, true);
          offset = dest.writeUInt32LE(0, offset, true);
          offset = dest.writeUInt32LE(0, offset, true);
          offset = dest.writeUInt32LE(entry.offset, offset, true);
          nameBuf.copy(dest, offset);
          offset += nameBuf.length;
        }
        var directoryLen = offset - directoryOffset;
        offset = dest.writeUInt32BE(1347093766, offset, true);
        offset = dest.writeUInt32LE(0, offset, true);
        offset = dest.writeUInt16LE(L, offset, true);
        offset = dest.writeUInt16LE(L, offset, true);
        offset = dest.writeUInt32LE(directoryLen, offset, true);
        offset = dest.writeUInt32LE(directoryOffset, offset, true);
        offset = dest.writeUInt16LE(0, offset, true);
        return dest;
      });
    };
    ZipFile.prototype.entries = function() {
      var keys = Object.keys(this), cursor = 0, len = keys.length, self2 = this;
      var ret2 = {
        next: function() {
          if (cursor === len) {
            return { done: true };
          } else {
            var key = keys[cursor++];
            return { done: false, value: [key, self2[key]] };
          }
        }
      };
      if (typeof Symbol === "function" && Symbol.iterator) {
        ret2[Symbol.iterator] = function() {
          return ret2;
        };
      }
      return ret2;
    };
    if (typeof Symbol === "function" && Symbol.iterator) {
      ZipFile.prototype[Symbol.iterator] = function() {
        var keys = Object.keys(this), cursor = 0, len = keys.length, self2 = this;
        return {
          next: function() {
            if (cursor === len) {
              return { done: true };
            } else {
              var key = keys[cursor++];
              return { done: false, value: self2[key] };
            }
          }
        };
      };
    }
    ZipFile.prototype.close = function() {
    };
    ZipFile.prototype._closeHook = function(cb) {
      var _close = this.close;
      Object.defineProperty(this, "close", {
        enumurable: false,
        configurable: true,
        value: function() {
          cb.call(this);
          _close.call(this);
        }
      });
      return this;
    };
    function ZipEntry(name, options) {
      this.name = name;
      this.options = options;
      if (this.noCompress = options && options.compressed === false) {
        options.level = 0;
      }
      this.buffer = this.compressed = null;
      this.originalSize = this.crc32 = 0;
      this._deflatePending = this._inflatePending = null;
      this.isDir = false;
    }
    ZipEntry.prototype.inflate = function() {
      if (this.buffer) {
        return Promise2.resolve(this.buffer);
      }
      if (this._inflatePending) {
        return this._inflatePending;
      }
      var self2 = this;
      return this._inflatePending = new Promise2(function(resolve2) {
        var bufs = [];
        self2.toReadStream().on("data", bufs.push.bind(bufs)).on("end", function() {
          self2._inflatePending = null;
          resolve2(Buffer.concat(bufs));
        });
      });
    };
    ZipEntry.prototype.toReadStream = function() {
      if (this.buffer) {
        var ret2 = new stream2.Readable();
        ret2.push(this.buffer);
        ret2.push(null);
        return ret2;
      }
      ret2 = zlib.createInflateRaw();
      this.pipe(ret2);
      return ret2;
    };
    ZipEntry.prototype._read = function() {
    };
    ZipEntry.prototype.pipe = function(writable) {
      var buf;
      if (this.compressed && !this.noCompress) {
        buf = this.compressed;
      } else if (this.buffer) {
        var transform = zlib.createDeflateRaw(this.options);
        transform.pipe(writable);
        buf = this.buffer;
        writable = transform;
      } else {
        buf = this.compressed = this._read();
        delete this._read;
      }
      writable.write(buf);
      writable.end();
    };
    ZipEntry.prototype._compress = function() {
      if (this.isDir) {
        return null;
      }
      var compressed = this.compressed;
      if (compressed) {
        return Promise2.resolve(compressed);
      }
      if (this._deflatePending) {
        return this._deflatePending;
      }
      var self2 = this;
      return this._deflatePending = new Promise2(function(resolve2, reject2) {
        zlib.deflateRaw(self2.buffer, self2.options, function(err, buf) {
          if (err) {
            reject2(err);
          } else {
            self2._deflatePending = null;
            resolve2(self2.compressed = buf);
          }
        });
      });
    };
    function zipFile(fileLength, read, readAll) {
      var buf = read(fileLength - 22, 22);
      if (buf.readUInt32BE(0) !== 1347093766) {
        throw new Error("Bad zip file format");
      }
      var dirsLength = buf.readUInt32LE(12, true), dirsOffset = buf.readUInt32LE(16, true);
      buf = read(dirsOffset, dirsLength);
      var ret2 = new ZipFile();
      for (var pos = 0, nextPos; pos < dirsLength; pos = nextPos) {
        if (buf.readUInt32BE(pos) !== 1347092738) {
          throw new Error("Bad zip file chunk");
        }
        var nameLen = buf.readUInt16LE(pos + 28);
        var name = buf.slice(pos + 46, pos + 46 + nameLen).toString(), isDir = name[name.length - 1] === "/", extraLen = buf.readUInt16LE(pos + 30), commentLen = buf.readUInt16LE(pos + 32);
        nextPos = pos + 46 + nameLen + extraLen + commentLen;
        var compressed = buf[pos + 10] !== 0;
        var entry = ret2[name] = new ZipEntry(name, compressed ? null : {
          compressed: false
        });
        if (isDir) {
          entry.isDir = true;
          entry.crc32 = 0;
          entry.originalSize = 0;
        } else {
          entry.crc32 = buf.readUInt32LE(pos + 16);
          entry.originalSize = buf.readUInt32LE(pos + 24);
          var offset = buf.readUInt32LE(pos + 42) + 28, length = buf.readUInt32LE(pos + 20);
          offset += 2 + nameLen + read(offset, 2).readUInt16LE(0, true);
          if (readAll) {
            entry.compressed = read(offset, length);
            if (!compressed) {
              entry.buffer = entry.compressed;
            }
          } else {
            entry._read = read.bind(null, offset, length);
          }
        }
      }
      return ret2;
    }
    var fs15 = require("fs");
    exports2.unzip = function(file) {
      if (typeof file === "string") {
        file = fs15.openSync(file, "r");
      }
      if (typeof file === "number") {
        return zipFile(fs15.fstatSync(file).size, function(offset, length) {
          var buf = new Buffer(length);
          for (var red = 0; red < length; ) {
            red += fs15.readSync(file, buf, red, length - red, offset + red);
          }
          return buf;
        }, false)._closeHook(function() {
          fs15.closeSync(file);
        });
      } else if (Buffer.isBuffer(file)) {
        return zipFile(file.length, function(offset, length) {
          return file.slice(offset, offset + length);
        }, true);
      } else {
        throw new Error("Expected file path, fd, or a buffer");
      }
    };
    var crc_table = new Uint32Array(256);
    for (i = 0; i < 256; i++) {
      c = i;
      for (j = 0; j < 8; j++) {
        cr = c & 1;
        c = c >> 1 & 2147483647;
        if (cr) {
          c ^= 3988292384;
        }
      }
      crc_table[i] = c;
    }
    var c;
    var cr;
    var j;
    var i;
    function crc32(arr) {
      var crc = -1;
      for (var i2 = 0, end = arr.length; i2 < end; i2++) {
        crc = crc_table[crc & 255 ^ arr[i2]] ^ crc >> 8 & 16777215;
      }
      return ~crc;
    }
  }
});

// node_modules/sax/lib/sax.js
var require_sax = __commonJS({
  "node_modules/sax/lib/sax.js"(exports2) {
    (function(sax) {
      sax.parser = function(strict, opt) {
        return new SAXParser(strict, opt);
      };
      sax.SAXParser = SAXParser;
      sax.SAXStream = SAXStream;
      sax.createStream = createStream;
      sax.MAX_BUFFER_LENGTH = 64 * 1024;
      var buffers = [
        "comment",
        "sgmlDecl",
        "textNode",
        "tagName",
        "doctype",
        "procInstName",
        "procInstBody",
        "entity",
        "attribName",
        "attribValue",
        "cdata",
        "script"
      ];
      sax.EVENTS = [
        "text",
        "processinginstruction",
        "sgmldeclaration",
        "doctype",
        "comment",
        "opentagstart",
        "attribute",
        "opentag",
        "closetag",
        "opencdata",
        "cdata",
        "closecdata",
        "error",
        "end",
        "ready",
        "script",
        "opennamespace",
        "closenamespace"
      ];
      function SAXParser(strict, opt) {
        if (!(this instanceof SAXParser)) {
          return new SAXParser(strict, opt);
        }
        var parser = this;
        clearBuffers(parser);
        parser.q = parser.c = "";
        parser.bufferCheckPosition = sax.MAX_BUFFER_LENGTH;
        parser.opt = opt || {};
        parser.opt.lowercase = parser.opt.lowercase || parser.opt.lowercasetags;
        parser.looseCase = parser.opt.lowercase ? "toLowerCase" : "toUpperCase";
        parser.tags = [];
        parser.closed = parser.closedRoot = parser.sawRoot = false;
        parser.tag = parser.error = null;
        parser.strict = !!strict;
        parser.noscript = !!(strict || parser.opt.noscript);
        parser.state = S.BEGIN;
        parser.strictEntities = parser.opt.strictEntities;
        parser.ENTITIES = parser.strictEntities ? Object.create(sax.XML_ENTITIES) : Object.create(sax.ENTITIES);
        parser.attribList = [];
        if (parser.opt.xmlns) {
          parser.ns = Object.create(rootNS);
        }
        parser.trackPosition = parser.opt.position !== false;
        if (parser.trackPosition) {
          parser.position = parser.line = parser.column = 0;
        }
        emit(parser, "onready");
      }
      if (!Object.create) {
        Object.create = function(o) {
          function F() {
          }
          F.prototype = o;
          var newf = new F();
          return newf;
        };
      }
      if (!Object.keys) {
        Object.keys = function(o) {
          var a = [];
          for (var i in o) if (o.hasOwnProperty(i)) a.push(i);
          return a;
        };
      }
      function checkBufferLength(parser) {
        var maxAllowed = Math.max(sax.MAX_BUFFER_LENGTH, 10);
        var maxActual = 0;
        for (var i = 0, l = buffers.length; i < l; i++) {
          var len = parser[buffers[i]].length;
          if (len > maxAllowed) {
            switch (buffers[i]) {
              case "textNode":
                closeText(parser);
                break;
              case "cdata":
                emitNode(parser, "oncdata", parser.cdata);
                parser.cdata = "";
                break;
              case "script":
                emitNode(parser, "onscript", parser.script);
                parser.script = "";
                break;
              default:
                error(parser, "Max buffer length exceeded: " + buffers[i]);
            }
          }
          maxActual = Math.max(maxActual, len);
        }
        var m = sax.MAX_BUFFER_LENGTH - maxActual;
        parser.bufferCheckPosition = m + parser.position;
      }
      function clearBuffers(parser) {
        for (var i = 0, l = buffers.length; i < l; i++) {
          parser[buffers[i]] = "";
        }
      }
      function flushBuffers(parser) {
        closeText(parser);
        if (parser.cdata !== "") {
          emitNode(parser, "oncdata", parser.cdata);
          parser.cdata = "";
        }
        if (parser.script !== "") {
          emitNode(parser, "onscript", parser.script);
          parser.script = "";
        }
      }
      SAXParser.prototype = {
        end: function() {
          end(this);
        },
        write,
        resume: function() {
          this.error = null;
          return this;
        },
        close: function() {
          return this.write(null);
        },
        flush: function() {
          flushBuffers(this);
        }
      };
      var Stream;
      try {
        Stream = require("stream").Stream;
      } catch (ex) {
        Stream = function() {
        };
      }
      var streamWraps = sax.EVENTS.filter(function(ev) {
        return ev !== "error" && ev !== "end";
      });
      function createStream(strict, opt) {
        return new SAXStream(strict, opt);
      }
      function SAXStream(strict, opt) {
        if (!(this instanceof SAXStream)) {
          return new SAXStream(strict, opt);
        }
        Stream.apply(this);
        this._parser = new SAXParser(strict, opt);
        this.writable = true;
        this.readable = true;
        var me = this;
        this._parser.onend = function() {
          me.emit("end");
        };
        this._parser.onerror = function(er) {
          me.emit("error", er);
          me._parser.error = null;
        };
        this._decoder = null;
        streamWraps.forEach(function(ev) {
          Object.defineProperty(me, "on" + ev, {
            get: function() {
              return me._parser["on" + ev];
            },
            set: function(h) {
              if (!h) {
                me.removeAllListeners(ev);
                me._parser["on" + ev] = h;
                return h;
              }
              me.on(ev, h);
            },
            enumerable: true,
            configurable: false
          });
        });
      }
      SAXStream.prototype = Object.create(Stream.prototype, {
        constructor: {
          value: SAXStream
        }
      });
      SAXStream.prototype.write = function(data) {
        if (typeof Buffer === "function" && typeof Buffer.isBuffer === "function" && Buffer.isBuffer(data)) {
          if (!this._decoder) {
            var SD = require("string_decoder").StringDecoder;
            this._decoder = new SD("utf8");
          }
          data = this._decoder.write(data);
        }
        this._parser.write(data.toString());
        this.emit("data", data);
        return true;
      };
      SAXStream.prototype.end = function(chunk) {
        if (chunk && chunk.length) {
          this.write(chunk);
        }
        this._parser.end();
        return true;
      };
      SAXStream.prototype.on = function(ev, handler3) {
        var me = this;
        if (!me._parser["on" + ev] && streamWraps.indexOf(ev) !== -1) {
          me._parser["on" + ev] = function() {
            var args = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
            args.splice(0, 0, ev);
            me.emit.apply(me, args);
          };
        }
        return Stream.prototype.on.call(me, ev, handler3);
      };
      var CDATA = "[CDATA[";
      var DOCTYPE = "DOCTYPE";
      var XML_NAMESPACE = "http://www.w3.org/XML/1998/namespace";
      var XMLNS_NAMESPACE = "http://www.w3.org/2000/xmlns/";
      var rootNS = { xml: XML_NAMESPACE, xmlns: XMLNS_NAMESPACE };
      var nameStart = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/;
      var nameBody = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
      var entityStart = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/;
      var entityBody = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
      function isWhitespace(c) {
        return c === " " || c === "\n" || c === "\r" || c === "	";
      }
      function isQuote(c) {
        return c === '"' || c === "'";
      }
      function isAttribEnd(c) {
        return c === ">" || isWhitespace(c);
      }
      function isMatch(regex, c) {
        return regex.test(c);
      }
      function notMatch(regex, c) {
        return !isMatch(regex, c);
      }
      var S = 0;
      sax.STATE = {
        BEGIN: S++,
        // leading byte order mark or whitespace
        BEGIN_WHITESPACE: S++,
        // leading whitespace
        TEXT: S++,
        // general stuff
        TEXT_ENTITY: S++,
        // &amp and such.
        OPEN_WAKA: S++,
        // <
        SGML_DECL: S++,
        // <!BLARG
        SGML_DECL_QUOTED: S++,
        // <!BLARG foo "bar
        DOCTYPE: S++,
        // <!DOCTYPE
        DOCTYPE_QUOTED: S++,
        // <!DOCTYPE "//blah
        DOCTYPE_DTD: S++,
        // <!DOCTYPE "//blah" [ ...
        DOCTYPE_DTD_QUOTED: S++,
        // <!DOCTYPE "//blah" [ "foo
        COMMENT_STARTING: S++,
        // <!-
        COMMENT: S++,
        // <!--
        COMMENT_ENDING: S++,
        // <!-- blah -
        COMMENT_ENDED: S++,
        // <!-- blah --
        CDATA: S++,
        // <![CDATA[ something
        CDATA_ENDING: S++,
        // ]
        CDATA_ENDING_2: S++,
        // ]]
        PROC_INST: S++,
        // <?hi
        PROC_INST_BODY: S++,
        // <?hi there
        PROC_INST_ENDING: S++,
        // <?hi "there" ?
        OPEN_TAG: S++,
        // <strong
        OPEN_TAG_SLASH: S++,
        // <strong /
        ATTRIB: S++,
        // <a
        ATTRIB_NAME: S++,
        // <a foo
        ATTRIB_NAME_SAW_WHITE: S++,
        // <a foo _
        ATTRIB_VALUE: S++,
        // <a foo=
        ATTRIB_VALUE_QUOTED: S++,
        // <a foo="bar
        ATTRIB_VALUE_CLOSED: S++,
        // <a foo="bar"
        ATTRIB_VALUE_UNQUOTED: S++,
        // <a foo=bar
        ATTRIB_VALUE_ENTITY_Q: S++,
        // <foo bar="&quot;"
        ATTRIB_VALUE_ENTITY_U: S++,
        // <foo bar=&quot
        CLOSE_TAG: S++,
        // </a
        CLOSE_TAG_SAW_WHITE: S++,
        // </a   >
        SCRIPT: S++,
        // <script> ...
        SCRIPT_ENDING: S++
        // <script> ... <
      };
      sax.XML_ENTITIES = {
        "amp": "&",
        "gt": ">",
        "lt": "<",
        "quot": '"',
        "apos": "'"
      };
      sax.ENTITIES = {
        "amp": "&",
        "gt": ">",
        "lt": "<",
        "quot": '"',
        "apos": "'",
        "AElig": 198,
        "Aacute": 193,
        "Acirc": 194,
        "Agrave": 192,
        "Aring": 197,
        "Atilde": 195,
        "Auml": 196,
        "Ccedil": 199,
        "ETH": 208,
        "Eacute": 201,
        "Ecirc": 202,
        "Egrave": 200,
        "Euml": 203,
        "Iacute": 205,
        "Icirc": 206,
        "Igrave": 204,
        "Iuml": 207,
        "Ntilde": 209,
        "Oacute": 211,
        "Ocirc": 212,
        "Ograve": 210,
        "Oslash": 216,
        "Otilde": 213,
        "Ouml": 214,
        "THORN": 222,
        "Uacute": 218,
        "Ucirc": 219,
        "Ugrave": 217,
        "Uuml": 220,
        "Yacute": 221,
        "aacute": 225,
        "acirc": 226,
        "aelig": 230,
        "agrave": 224,
        "aring": 229,
        "atilde": 227,
        "auml": 228,
        "ccedil": 231,
        "eacute": 233,
        "ecirc": 234,
        "egrave": 232,
        "eth": 240,
        "euml": 235,
        "iacute": 237,
        "icirc": 238,
        "igrave": 236,
        "iuml": 239,
        "ntilde": 241,
        "oacute": 243,
        "ocirc": 244,
        "ograve": 242,
        "oslash": 248,
        "otilde": 245,
        "ouml": 246,
        "szlig": 223,
        "thorn": 254,
        "uacute": 250,
        "ucirc": 251,
        "ugrave": 249,
        "uuml": 252,
        "yacute": 253,
        "yuml": 255,
        "copy": 169,
        "reg": 174,
        "nbsp": 160,
        "iexcl": 161,
        "cent": 162,
        "pound": 163,
        "curren": 164,
        "yen": 165,
        "brvbar": 166,
        "sect": 167,
        "uml": 168,
        "ordf": 170,
        "laquo": 171,
        "not": 172,
        "shy": 173,
        "macr": 175,
        "deg": 176,
        "plusmn": 177,
        "sup1": 185,
        "sup2": 178,
        "sup3": 179,
        "acute": 180,
        "micro": 181,
        "para": 182,
        "middot": 183,
        "cedil": 184,
        "ordm": 186,
        "raquo": 187,
        "frac14": 188,
        "frac12": 189,
        "frac34": 190,
        "iquest": 191,
        "times": 215,
        "divide": 247,
        "OElig": 338,
        "oelig": 339,
        "Scaron": 352,
        "scaron": 353,
        "Yuml": 376,
        "fnof": 402,
        "circ": 710,
        "tilde": 732,
        "Alpha": 913,
        "Beta": 914,
        "Gamma": 915,
        "Delta": 916,
        "Epsilon": 917,
        "Zeta": 918,
        "Eta": 919,
        "Theta": 920,
        "Iota": 921,
        "Kappa": 922,
        "Lambda": 923,
        "Mu": 924,
        "Nu": 925,
        "Xi": 926,
        "Omicron": 927,
        "Pi": 928,
        "Rho": 929,
        "Sigma": 931,
        "Tau": 932,
        "Upsilon": 933,
        "Phi": 934,
        "Chi": 935,
        "Psi": 936,
        "Omega": 937,
        "alpha": 945,
        "beta": 946,
        "gamma": 947,
        "delta": 948,
        "epsilon": 949,
        "zeta": 950,
        "eta": 951,
        "theta": 952,
        "iota": 953,
        "kappa": 954,
        "lambda": 955,
        "mu": 956,
        "nu": 957,
        "xi": 958,
        "omicron": 959,
        "pi": 960,
        "rho": 961,
        "sigmaf": 962,
        "sigma": 963,
        "tau": 964,
        "upsilon": 965,
        "phi": 966,
        "chi": 967,
        "psi": 968,
        "omega": 969,
        "thetasym": 977,
        "upsih": 978,
        "piv": 982,
        "ensp": 8194,
        "emsp": 8195,
        "thinsp": 8201,
        "zwnj": 8204,
        "zwj": 8205,
        "lrm": 8206,
        "rlm": 8207,
        "ndash": 8211,
        "mdash": 8212,
        "lsquo": 8216,
        "rsquo": 8217,
        "sbquo": 8218,
        "ldquo": 8220,
        "rdquo": 8221,
        "bdquo": 8222,
        "dagger": 8224,
        "Dagger": 8225,
        "bull": 8226,
        "hellip": 8230,
        "permil": 8240,
        "prime": 8242,
        "Prime": 8243,
        "lsaquo": 8249,
        "rsaquo": 8250,
        "oline": 8254,
        "frasl": 8260,
        "euro": 8364,
        "image": 8465,
        "weierp": 8472,
        "real": 8476,
        "trade": 8482,
        "alefsym": 8501,
        "larr": 8592,
        "uarr": 8593,
        "rarr": 8594,
        "darr": 8595,
        "harr": 8596,
        "crarr": 8629,
        "lArr": 8656,
        "uArr": 8657,
        "rArr": 8658,
        "dArr": 8659,
        "hArr": 8660,
        "forall": 8704,
        "part": 8706,
        "exist": 8707,
        "empty": 8709,
        "nabla": 8711,
        "isin": 8712,
        "notin": 8713,
        "ni": 8715,
        "prod": 8719,
        "sum": 8721,
        "minus": 8722,
        "lowast": 8727,
        "radic": 8730,
        "prop": 8733,
        "infin": 8734,
        "ang": 8736,
        "and": 8743,
        "or": 8744,
        "cap": 8745,
        "cup": 8746,
        "int": 8747,
        "there4": 8756,
        "sim": 8764,
        "cong": 8773,
        "asymp": 8776,
        "ne": 8800,
        "equiv": 8801,
        "le": 8804,
        "ge": 8805,
        "sub": 8834,
        "sup": 8835,
        "nsub": 8836,
        "sube": 8838,
        "supe": 8839,
        "oplus": 8853,
        "otimes": 8855,
        "perp": 8869,
        "sdot": 8901,
        "lceil": 8968,
        "rceil": 8969,
        "lfloor": 8970,
        "rfloor": 8971,
        "lang": 9001,
        "rang": 9002,
        "loz": 9674,
        "spades": 9824,
        "clubs": 9827,
        "hearts": 9829,
        "diams": 9830
      };
      Object.keys(sax.ENTITIES).forEach(function(key) {
        var e = sax.ENTITIES[key];
        var s2 = typeof e === "number" ? String.fromCharCode(e) : e;
        sax.ENTITIES[key] = s2;
      });
      for (var s in sax.STATE) {
        sax.STATE[sax.STATE[s]] = s;
      }
      S = sax.STATE;
      function emit(parser, event, data) {
        parser[event] && parser[event](data);
      }
      function emitNode(parser, nodeType, data) {
        if (parser.textNode) closeText(parser);
        emit(parser, nodeType, data);
      }
      function closeText(parser) {
        parser.textNode = textopts(parser.opt, parser.textNode);
        if (parser.textNode) emit(parser, "ontext", parser.textNode);
        parser.textNode = "";
      }
      function textopts(opt, text) {
        if (opt.trim) text = text.trim();
        if (opt.normalize) text = text.replace(/\s+/g, " ");
        return text;
      }
      function error(parser, er) {
        closeText(parser);
        if (parser.trackPosition) {
          er += "\nLine: " + parser.line + "\nColumn: " + parser.column + "\nChar: " + parser.c;
        }
        er = new Error(er);
        parser.error = er;
        emit(parser, "onerror", er);
        return parser;
      }
      function end(parser) {
        if (parser.sawRoot && !parser.closedRoot) strictFail(parser, "Unclosed root tag");
        if (parser.state !== S.BEGIN && parser.state !== S.BEGIN_WHITESPACE && parser.state !== S.TEXT) {
          error(parser, "Unexpected end");
        }
        closeText(parser);
        parser.c = "";
        parser.closed = true;
        emit(parser, "onend");
        SAXParser.call(parser, parser.strict, parser.opt);
        return parser;
      }
      function strictFail(parser, message) {
        if (typeof parser !== "object" || !(parser instanceof SAXParser)) {
          throw new Error("bad call to strictFail");
        }
        if (parser.strict) {
          error(parser, message);
        }
      }
      function newTag(parser) {
        if (!parser.strict) parser.tagName = parser.tagName[parser.looseCase]();
        var parent = parser.tags[parser.tags.length - 1] || parser;
        var tag = parser.tag = { name: parser.tagName, attributes: {} };
        if (parser.opt.xmlns) {
          tag.ns = parent.ns;
        }
        parser.attribList.length = 0;
        emitNode(parser, "onopentagstart", tag);
      }
      function qname(name, attribute) {
        var i = name.indexOf(":");
        var qualName = i < 0 ? ["", name] : name.split(":");
        var prefix = qualName[0];
        var local = qualName[1];
        if (attribute && name === "xmlns") {
          prefix = "xmlns";
          local = "";
        }
        return { prefix, local };
      }
      function attrib(parser) {
        if (!parser.strict) {
          parser.attribName = parser.attribName[parser.looseCase]();
        }
        if (parser.attribList.indexOf(parser.attribName) !== -1 || parser.tag.attributes.hasOwnProperty(parser.attribName)) {
          parser.attribName = parser.attribValue = "";
          return;
        }
        if (parser.opt.xmlns) {
          var qn = qname(parser.attribName, true);
          var prefix = qn.prefix;
          var local = qn.local;
          if (prefix === "xmlns") {
            if (local === "xml" && parser.attribValue !== XML_NAMESPACE) {
              strictFail(
                parser,
                "xml: prefix must be bound to " + XML_NAMESPACE + "\nActual: " + parser.attribValue
              );
            } else if (local === "xmlns" && parser.attribValue !== XMLNS_NAMESPACE) {
              strictFail(
                parser,
                "xmlns: prefix must be bound to " + XMLNS_NAMESPACE + "\nActual: " + parser.attribValue
              );
            } else {
              var tag = parser.tag;
              var parent = parser.tags[parser.tags.length - 1] || parser;
              if (tag.ns === parent.ns) {
                tag.ns = Object.create(parent.ns);
              }
              tag.ns[local] = parser.attribValue;
            }
          }
          parser.attribList.push([parser.attribName, parser.attribValue]);
        } else {
          parser.tag.attributes[parser.attribName] = parser.attribValue;
          emitNode(parser, "onattribute", {
            name: parser.attribName,
            value: parser.attribValue
          });
        }
        parser.attribName = parser.attribValue = "";
      }
      function openTag(parser, selfClosing) {
        if (parser.opt.xmlns) {
          var tag = parser.tag;
          var qn = qname(parser.tagName);
          tag.prefix = qn.prefix;
          tag.local = qn.local;
          tag.uri = tag.ns[qn.prefix] || "";
          if (tag.prefix && !tag.uri) {
            strictFail(parser, "Unbound namespace prefix: " + JSON.stringify(parser.tagName));
            tag.uri = qn.prefix;
          }
          var parent = parser.tags[parser.tags.length - 1] || parser;
          if (tag.ns && parent.ns !== tag.ns) {
            Object.keys(tag.ns).forEach(function(p) {
              emitNode(parser, "onopennamespace", {
                prefix: p,
                uri: tag.ns[p]
              });
            });
          }
          for (var i = 0, l = parser.attribList.length; i < l; i++) {
            var nv = parser.attribList[i];
            var name = nv[0];
            var value = nv[1];
            var qualName = qname(name, true);
            var prefix = qualName.prefix;
            var local = qualName.local;
            var uri = prefix === "" ? "" : tag.ns[prefix] || "";
            var a = {
              name,
              value,
              prefix,
              local,
              uri
            };
            if (prefix && prefix !== "xmlns" && !uri) {
              strictFail(parser, "Unbound namespace prefix: " + JSON.stringify(prefix));
              a.uri = prefix;
            }
            parser.tag.attributes[name] = a;
            emitNode(parser, "onattribute", a);
          }
          parser.attribList.length = 0;
        }
        parser.tag.isSelfClosing = !!selfClosing;
        parser.sawRoot = true;
        parser.tags.push(parser.tag);
        emitNode(parser, "onopentag", parser.tag);
        if (!selfClosing) {
          if (!parser.noscript && parser.tagName.toLowerCase() === "script") {
            parser.state = S.SCRIPT;
          } else {
            parser.state = S.TEXT;
          }
          parser.tag = null;
          parser.tagName = "";
        }
        parser.attribName = parser.attribValue = "";
        parser.attribList.length = 0;
      }
      function closeTag(parser) {
        if (!parser.tagName) {
          strictFail(parser, "Weird empty close tag.");
          parser.textNode += "</>";
          parser.state = S.TEXT;
          return;
        }
        if (parser.script) {
          if (parser.tagName !== "script") {
            parser.script += "</" + parser.tagName + ">";
            parser.tagName = "";
            parser.state = S.SCRIPT;
            return;
          }
          emitNode(parser, "onscript", parser.script);
          parser.script = "";
        }
        var t = parser.tags.length;
        var tagName = parser.tagName;
        if (!parser.strict) {
          tagName = tagName[parser.looseCase]();
        }
        var closeTo = tagName;
        while (t--) {
          var close = parser.tags[t];
          if (close.name !== closeTo) {
            strictFail(parser, "Unexpected close tag");
          } else {
            break;
          }
        }
        if (t < 0) {
          strictFail(parser, "Unmatched closing tag: " + parser.tagName);
          parser.textNode += "</" + parser.tagName + ">";
          parser.state = S.TEXT;
          return;
        }
        parser.tagName = tagName;
        var s2 = parser.tags.length;
        while (s2-- > t) {
          var tag = parser.tag = parser.tags.pop();
          parser.tagName = parser.tag.name;
          emitNode(parser, "onclosetag", parser.tagName);
          var x = {};
          for (var i in tag.ns) {
            x[i] = tag.ns[i];
          }
          var parent = parser.tags[parser.tags.length - 1] || parser;
          if (parser.opt.xmlns && tag.ns !== parent.ns) {
            Object.keys(tag.ns).forEach(function(p) {
              var n = tag.ns[p];
              emitNode(parser, "onclosenamespace", { prefix: p, uri: n });
            });
          }
        }
        if (t === 0) parser.closedRoot = true;
        parser.tagName = parser.attribValue = parser.attribName = "";
        parser.attribList.length = 0;
        parser.state = S.TEXT;
      }
      function parseEntity(parser) {
        var entity = parser.entity;
        var entityLC = entity.toLowerCase();
        var num;
        var numStr = "";
        if (parser.ENTITIES[entity]) {
          return parser.ENTITIES[entity];
        }
        if (parser.ENTITIES[entityLC]) {
          return parser.ENTITIES[entityLC];
        }
        entity = entityLC;
        if (entity.charAt(0) === "#") {
          if (entity.charAt(1) === "x") {
            entity = entity.slice(2);
            num = parseInt(entity, 16);
            numStr = num.toString(16);
          } else {
            entity = entity.slice(1);
            num = parseInt(entity, 10);
            numStr = num.toString(10);
          }
        }
        entity = entity.replace(/^0+/, "");
        if (isNaN(num) || numStr.toLowerCase() !== entity) {
          strictFail(parser, "Invalid character entity");
          return "&" + parser.entity + ";";
        }
        return String.fromCodePoint(num);
      }
      function beginWhiteSpace(parser, c) {
        if (c === "<") {
          parser.state = S.OPEN_WAKA;
          parser.startTagPosition = parser.position;
        } else if (!isWhitespace(c)) {
          strictFail(parser, "Non-whitespace before first tag.");
          parser.textNode = c;
          parser.state = S.TEXT;
        }
      }
      function charAt(chunk, i) {
        var result = "";
        if (i < chunk.length) {
          result = chunk.charAt(i);
        }
        return result;
      }
      function write(chunk) {
        var parser = this;
        if (this.error) {
          throw this.error;
        }
        if (parser.closed) {
          return error(
            parser,
            "Cannot write after close. Assign an onready handler."
          );
        }
        if (chunk === null) {
          return end(parser);
        }
        if (typeof chunk === "object") {
          chunk = chunk.toString();
        }
        var i = 0;
        var c = "";
        while (true) {
          c = charAt(chunk, i++);
          parser.c = c;
          if (!c) {
            break;
          }
          if (parser.trackPosition) {
            parser.position++;
            if (c === "\n") {
              parser.line++;
              parser.column = 0;
            } else {
              parser.column++;
            }
          }
          switch (parser.state) {
            case S.BEGIN:
              parser.state = S.BEGIN_WHITESPACE;
              if (c === "\uFEFF") {
                continue;
              }
              beginWhiteSpace(parser, c);
              continue;
            case S.BEGIN_WHITESPACE:
              beginWhiteSpace(parser, c);
              continue;
            case S.TEXT:
              if (parser.sawRoot && !parser.closedRoot) {
                var starti = i - 1;
                while (c && c !== "<" && c !== "&") {
                  c = charAt(chunk, i++);
                  if (c && parser.trackPosition) {
                    parser.position++;
                    if (c === "\n") {
                      parser.line++;
                      parser.column = 0;
                    } else {
                      parser.column++;
                    }
                  }
                }
                parser.textNode += chunk.substring(starti, i - 1);
              }
              if (c === "<" && !(parser.sawRoot && parser.closedRoot && !parser.strict)) {
                parser.state = S.OPEN_WAKA;
                parser.startTagPosition = parser.position;
              } else {
                if (!isWhitespace(c) && (!parser.sawRoot || parser.closedRoot)) {
                  strictFail(parser, "Text data outside of root node.");
                }
                if (c === "&") {
                  parser.state = S.TEXT_ENTITY;
                } else {
                  parser.textNode += c;
                }
              }
              continue;
            case S.SCRIPT:
              if (c === "<") {
                parser.state = S.SCRIPT_ENDING;
              } else {
                parser.script += c;
              }
              continue;
            case S.SCRIPT_ENDING:
              if (c === "/") {
                parser.state = S.CLOSE_TAG;
              } else {
                parser.script += "<" + c;
                parser.state = S.SCRIPT;
              }
              continue;
            case S.OPEN_WAKA:
              if (c === "!") {
                parser.state = S.SGML_DECL;
                parser.sgmlDecl = "";
              } else if (isWhitespace(c)) {
              } else if (isMatch(nameStart, c)) {
                parser.state = S.OPEN_TAG;
                parser.tagName = c;
              } else if (c === "/") {
                parser.state = S.CLOSE_TAG;
                parser.tagName = "";
              } else if (c === "?") {
                parser.state = S.PROC_INST;
                parser.procInstName = parser.procInstBody = "";
              } else {
                strictFail(parser, "Unencoded <");
                if (parser.startTagPosition + 1 < parser.position) {
                  var pad = parser.position - parser.startTagPosition;
                  c = new Array(pad).join(" ") + c;
                }
                parser.textNode += "<" + c;
                parser.state = S.TEXT;
              }
              continue;
            case S.SGML_DECL:
              if ((parser.sgmlDecl + c).toUpperCase() === CDATA) {
                emitNode(parser, "onopencdata");
                parser.state = S.CDATA;
                parser.sgmlDecl = "";
                parser.cdata = "";
              } else if (parser.sgmlDecl + c === "--") {
                parser.state = S.COMMENT;
                parser.comment = "";
                parser.sgmlDecl = "";
              } else if ((parser.sgmlDecl + c).toUpperCase() === DOCTYPE) {
                parser.state = S.DOCTYPE;
                if (parser.doctype || parser.sawRoot) {
                  strictFail(
                    parser,
                    "Inappropriately located doctype declaration"
                  );
                }
                parser.doctype = "";
                parser.sgmlDecl = "";
              } else if (c === ">") {
                emitNode(parser, "onsgmldeclaration", parser.sgmlDecl);
                parser.sgmlDecl = "";
                parser.state = S.TEXT;
              } else if (isQuote(c)) {
                parser.state = S.SGML_DECL_QUOTED;
                parser.sgmlDecl += c;
              } else {
                parser.sgmlDecl += c;
              }
              continue;
            case S.SGML_DECL_QUOTED:
              if (c === parser.q) {
                parser.state = S.SGML_DECL;
                parser.q = "";
              }
              parser.sgmlDecl += c;
              continue;
            case S.DOCTYPE:
              if (c === ">") {
                parser.state = S.TEXT;
                emitNode(parser, "ondoctype", parser.doctype);
                parser.doctype = true;
              } else {
                parser.doctype += c;
                if (c === "[") {
                  parser.state = S.DOCTYPE_DTD;
                } else if (isQuote(c)) {
                  parser.state = S.DOCTYPE_QUOTED;
                  parser.q = c;
                }
              }
              continue;
            case S.DOCTYPE_QUOTED:
              parser.doctype += c;
              if (c === parser.q) {
                parser.q = "";
                parser.state = S.DOCTYPE;
              }
              continue;
            case S.DOCTYPE_DTD:
              parser.doctype += c;
              if (c === "]") {
                parser.state = S.DOCTYPE;
              } else if (isQuote(c)) {
                parser.state = S.DOCTYPE_DTD_QUOTED;
                parser.q = c;
              }
              continue;
            case S.DOCTYPE_DTD_QUOTED:
              parser.doctype += c;
              if (c === parser.q) {
                parser.state = S.DOCTYPE_DTD;
                parser.q = "";
              }
              continue;
            case S.COMMENT:
              if (c === "-") {
                parser.state = S.COMMENT_ENDING;
              } else {
                parser.comment += c;
              }
              continue;
            case S.COMMENT_ENDING:
              if (c === "-") {
                parser.state = S.COMMENT_ENDED;
                parser.comment = textopts(parser.opt, parser.comment);
                if (parser.comment) {
                  emitNode(parser, "oncomment", parser.comment);
                }
                parser.comment = "";
              } else {
                parser.comment += "-" + c;
                parser.state = S.COMMENT;
              }
              continue;
            case S.COMMENT_ENDED:
              if (c !== ">") {
                strictFail(parser, "Malformed comment");
                parser.comment += "--" + c;
                parser.state = S.COMMENT;
              } else {
                parser.state = S.TEXT;
              }
              continue;
            case S.CDATA:
              if (c === "]") {
                parser.state = S.CDATA_ENDING;
              } else {
                parser.cdata += c;
              }
              continue;
            case S.CDATA_ENDING:
              if (c === "]") {
                parser.state = S.CDATA_ENDING_2;
              } else {
                parser.cdata += "]" + c;
                parser.state = S.CDATA;
              }
              continue;
            case S.CDATA_ENDING_2:
              if (c === ">") {
                if (parser.cdata) {
                  emitNode(parser, "oncdata", parser.cdata);
                }
                emitNode(parser, "onclosecdata");
                parser.cdata = "";
                parser.state = S.TEXT;
              } else if (c === "]") {
                parser.cdata += "]";
              } else {
                parser.cdata += "]]" + c;
                parser.state = S.CDATA;
              }
              continue;
            case S.PROC_INST:
              if (c === "?") {
                parser.state = S.PROC_INST_ENDING;
              } else if (isWhitespace(c)) {
                parser.state = S.PROC_INST_BODY;
              } else {
                parser.procInstName += c;
              }
              continue;
            case S.PROC_INST_BODY:
              if (!parser.procInstBody && isWhitespace(c)) {
                continue;
              } else if (c === "?") {
                parser.state = S.PROC_INST_ENDING;
              } else {
                parser.procInstBody += c;
              }
              continue;
            case S.PROC_INST_ENDING:
              if (c === ">") {
                emitNode(parser, "onprocessinginstruction", {
                  name: parser.procInstName,
                  body: parser.procInstBody
                });
                parser.procInstName = parser.procInstBody = "";
                parser.state = S.TEXT;
              } else {
                parser.procInstBody += "?" + c;
                parser.state = S.PROC_INST_BODY;
              }
              continue;
            case S.OPEN_TAG:
              if (isMatch(nameBody, c)) {
                parser.tagName += c;
              } else {
                newTag(parser);
                if (c === ">") {
                  openTag(parser);
                } else if (c === "/") {
                  parser.state = S.OPEN_TAG_SLASH;
                } else {
                  if (!isWhitespace(c)) {
                    strictFail(parser, "Invalid character in tag name");
                  }
                  parser.state = S.ATTRIB;
                }
              }
              continue;
            case S.OPEN_TAG_SLASH:
              if (c === ">") {
                openTag(parser, true);
                closeTag(parser);
              } else {
                strictFail(parser, "Forward-slash in opening tag not followed by >");
                parser.state = S.ATTRIB;
              }
              continue;
            case S.ATTRIB:
              if (isWhitespace(c)) {
                continue;
              } else if (c === ">") {
                openTag(parser);
              } else if (c === "/") {
                parser.state = S.OPEN_TAG_SLASH;
              } else if (isMatch(nameStart, c)) {
                parser.attribName = c;
                parser.attribValue = "";
                parser.state = S.ATTRIB_NAME;
              } else {
                strictFail(parser, "Invalid attribute name");
              }
              continue;
            case S.ATTRIB_NAME:
              if (c === "=") {
                parser.state = S.ATTRIB_VALUE;
              } else if (c === ">") {
                strictFail(parser, "Attribute without value");
                parser.attribValue = parser.attribName;
                attrib(parser);
                openTag(parser);
              } else if (isWhitespace(c)) {
                parser.state = S.ATTRIB_NAME_SAW_WHITE;
              } else if (isMatch(nameBody, c)) {
                parser.attribName += c;
              } else {
                strictFail(parser, "Invalid attribute name");
              }
              continue;
            case S.ATTRIB_NAME_SAW_WHITE:
              if (c === "=") {
                parser.state = S.ATTRIB_VALUE;
              } else if (isWhitespace(c)) {
                continue;
              } else {
                strictFail(parser, "Attribute without value");
                parser.tag.attributes[parser.attribName] = "";
                parser.attribValue = "";
                emitNode(parser, "onattribute", {
                  name: parser.attribName,
                  value: ""
                });
                parser.attribName = "";
                if (c === ">") {
                  openTag(parser);
                } else if (isMatch(nameStart, c)) {
                  parser.attribName = c;
                  parser.state = S.ATTRIB_NAME;
                } else {
                  strictFail(parser, "Invalid attribute name");
                  parser.state = S.ATTRIB;
                }
              }
              continue;
            case S.ATTRIB_VALUE:
              if (isWhitespace(c)) {
                continue;
              } else if (isQuote(c)) {
                parser.q = c;
                parser.state = S.ATTRIB_VALUE_QUOTED;
              } else {
                strictFail(parser, "Unquoted attribute value");
                parser.state = S.ATTRIB_VALUE_UNQUOTED;
                parser.attribValue = c;
              }
              continue;
            case S.ATTRIB_VALUE_QUOTED:
              if (c !== parser.q) {
                if (c === "&") {
                  parser.state = S.ATTRIB_VALUE_ENTITY_Q;
                } else {
                  parser.attribValue += c;
                }
                continue;
              }
              attrib(parser);
              parser.q = "";
              parser.state = S.ATTRIB_VALUE_CLOSED;
              continue;
            case S.ATTRIB_VALUE_CLOSED:
              if (isWhitespace(c)) {
                parser.state = S.ATTRIB;
              } else if (c === ">") {
                openTag(parser);
              } else if (c === "/") {
                parser.state = S.OPEN_TAG_SLASH;
              } else if (isMatch(nameStart, c)) {
                strictFail(parser, "No whitespace between attributes");
                parser.attribName = c;
                parser.attribValue = "";
                parser.state = S.ATTRIB_NAME;
              } else {
                strictFail(parser, "Invalid attribute name");
              }
              continue;
            case S.ATTRIB_VALUE_UNQUOTED:
              if (!isAttribEnd(c)) {
                if (c === "&") {
                  parser.state = S.ATTRIB_VALUE_ENTITY_U;
                } else {
                  parser.attribValue += c;
                }
                continue;
              }
              attrib(parser);
              if (c === ">") {
                openTag(parser);
              } else {
                parser.state = S.ATTRIB;
              }
              continue;
            case S.CLOSE_TAG:
              if (!parser.tagName) {
                if (isWhitespace(c)) {
                  continue;
                } else if (notMatch(nameStart, c)) {
                  if (parser.script) {
                    parser.script += "</" + c;
                    parser.state = S.SCRIPT;
                  } else {
                    strictFail(parser, "Invalid tagname in closing tag.");
                  }
                } else {
                  parser.tagName = c;
                }
              } else if (c === ">") {
                closeTag(parser);
              } else if (isMatch(nameBody, c)) {
                parser.tagName += c;
              } else if (parser.script) {
                parser.script += "</" + parser.tagName;
                parser.tagName = "";
                parser.state = S.SCRIPT;
              } else {
                if (!isWhitespace(c)) {
                  strictFail(parser, "Invalid tagname in closing tag");
                }
                parser.state = S.CLOSE_TAG_SAW_WHITE;
              }
              continue;
            case S.CLOSE_TAG_SAW_WHITE:
              if (isWhitespace(c)) {
                continue;
              }
              if (c === ">") {
                closeTag(parser);
              } else {
                strictFail(parser, "Invalid characters in closing tag");
              }
              continue;
            case S.TEXT_ENTITY:
            case S.ATTRIB_VALUE_ENTITY_Q:
            case S.ATTRIB_VALUE_ENTITY_U:
              var returnState;
              var buffer;
              switch (parser.state) {
                case S.TEXT_ENTITY:
                  returnState = S.TEXT;
                  buffer = "textNode";
                  break;
                case S.ATTRIB_VALUE_ENTITY_Q:
                  returnState = S.ATTRIB_VALUE_QUOTED;
                  buffer = "attribValue";
                  break;
                case S.ATTRIB_VALUE_ENTITY_U:
                  returnState = S.ATTRIB_VALUE_UNQUOTED;
                  buffer = "attribValue";
                  break;
              }
              if (c === ";") {
                parser[buffer] += parseEntity(parser);
                parser.entity = "";
                parser.state = returnState;
              } else if (isMatch(parser.entity.length ? entityBody : entityStart, c)) {
                parser.entity += c;
              } else {
                strictFail(parser, "Invalid character in entity name");
                parser[buffer] += "&" + parser.entity + c;
                parser.entity = "";
                parser.state = returnState;
              }
              continue;
            default:
              throw new Error(parser, "Unknown state: " + parser.state);
          }
        }
        if (parser.position >= parser.bufferCheckPosition) {
          checkBufferLength(parser);
        }
        return parser;
      }
      if (!String.fromCodePoint) {
        (function() {
          var stringFromCharCode = String.fromCharCode;
          var floor = Math.floor;
          var fromCodePoint = function() {
            var MAX_SIZE = 16384;
            var codeUnits = [];
            var highSurrogate;
            var lowSurrogate;
            var index = -1;
            var length = arguments.length;
            if (!length) {
              return "";
            }
            var result = "";
            while (++index < length) {
              var codePoint = Number(arguments[index]);
              if (!isFinite(codePoint) || // `NaN`, `+Infinity`, or `-Infinity`
              codePoint < 0 || // not a valid Unicode code point
              codePoint > 1114111 || // not a valid Unicode code point
              floor(codePoint) !== codePoint) {
                throw RangeError("Invalid code point: " + codePoint);
              }
              if (codePoint <= 65535) {
                codeUnits.push(codePoint);
              } else {
                codePoint -= 65536;
                highSurrogate = (codePoint >> 10) + 55296;
                lowSurrogate = codePoint % 1024 + 56320;
                codeUnits.push(highSurrogate, lowSurrogate);
              }
              if (index + 1 === length || codeUnits.length > MAX_SIZE) {
                result += stringFromCharCode.apply(null, codeUnits);
                codeUnits.length = 0;
              }
            }
            return result;
          };
          if (Object.defineProperty) {
            Object.defineProperty(String, "fromCodePoint", {
              value: fromCodePoint,
              configurable: true,
              writable: true
            });
          } else {
            String.fromCodePoint = fromCodePoint;
          }
        })();
      }
    })(typeof exports2 === "undefined" ? exports2.sax = {} : exports2);
  }
});

// node_modules/xmldoc/lib/xmldoc.js
var require_xmldoc = __commonJS({
  "node_modules/xmldoc/lib/xmldoc.js"(exports2, module2) {
    (function() {
      var sax;
      if (typeof module2 !== "undefined" && module2.exports && !global.xmldocAssumeBrowser) {
        sax = require_sax();
      } else {
        sax = this.sax;
        if (!sax) {
          throw new Error(
            "Expected sax to be defined. Make sure you're including sax.js before this file."
          );
        }
      }
      function XmlElement(tag) {
        var parser = delegates[delegates.length - 1].parser;
        this.name = tag.name;
        this.attr = tag.attributes;
        this.val = "";
        this.children = [];
        this.firstChild = null;
        this.lastChild = null;
        this.line = parser.line;
        this.column = parser.column;
        this.position = parser.position;
        this.startTagPosition = parser.startTagPosition;
      }
      XmlElement.prototype._addChild = function(child) {
        this.children.push(child);
        if (!this.firstChild) this.firstChild = child;
        this.lastChild = child;
      };
      XmlElement.prototype._opentag = function(tag) {
        var child = new XmlElement(tag);
        this._addChild(child);
        delegates.unshift(child);
      };
      XmlElement.prototype._closetag = function() {
        delegates.shift();
      };
      XmlElement.prototype._text = function(text) {
        if (typeof this.children === "undefined") return;
        this.val += text;
        this._addChild(new XmlTextNode(text));
      };
      XmlElement.prototype._cdata = function(cdata) {
        this.val += cdata;
        this._addChild(new XmlCDataNode(cdata));
      };
      XmlElement.prototype._comment = function(comment) {
        if (typeof this.children === "undefined") return;
        this._addChild(new XmlCommentNode(comment));
      };
      XmlElement.prototype._error = function(err) {
        throw err;
      };
      XmlElement.prototype.eachChild = function(iterator, context) {
        for (var i = 0, l = this.children.length; i < l; i++)
          if (this.children[i].type === "element") {
            if (iterator.call(context, this.children[i], i, this.children) === false)
              return;
          }
      };
      XmlElement.prototype.childNamed = function(name) {
        for (var i = 0, l = this.children.length; i < l; i++) {
          var child = this.children[i];
          if (child.name === name) return child;
        }
        return void 0;
      };
      XmlElement.prototype.childrenNamed = function(name) {
        var matches = [];
        for (var i = 0, l = this.children.length; i < l; i++)
          if (this.children[i].name === name) matches.push(this.children[i]);
        return matches;
      };
      XmlElement.prototype.childWithAttribute = function(name, value) {
        for (var i = 0, l = this.children.length; i < l; i++) {
          var child = this.children[i];
          if (child.type === "element" && (value && child.attr[name] === value || !value && child.attr[name]))
            return child;
        }
        return void 0;
      };
      XmlElement.prototype.descendantWithPath = function(path10) {
        var descendant = this;
        var components = path10.split(".");
        for (var i = 0, l = components.length; i < l; i++)
          if (descendant && descendant.type === "element")
            descendant = descendant.childNamed(components[i]);
          else return void 0;
        return descendant;
      };
      XmlElement.prototype.valueWithPath = function(path10) {
        var components = path10.split("@");
        var descendant = this.descendantWithPath(components[0]);
        if (descendant)
          return components.length > 1 ? descendant.attr[components[1]] : descendant.val;
        else return void 0;
      };
      XmlElement.prototype.toString = function(options) {
        return this.toStringWithIndent("", options);
      };
      XmlElement.prototype.toStringWithIndent = function(indent, options) {
        var s = indent + "<" + this.name;
        var linebreak = options && options.compressed ? "" : "\n";
        var preserveWhitespace = options && options.preserveWhitespace;
        for (var name in this.attr)
          if (Object.prototype.hasOwnProperty.call(this.attr, name))
            s += " " + name + '="' + escapeXML(this.attr[name]) + '"';
        if (this.children.length === 1 && this.children[0].type !== "element") {
          s += ">" + this.children[0].toString(options) + "</" + this.name + ">";
        } else if (this.children.length) {
          s += ">" + linebreak;
          var childIndent = indent + (options && options.compressed ? "" : "  ");
          for (var i = 0, l = this.children.length; i < l; i++) {
            s += this.children[i].toStringWithIndent(childIndent, options) + linebreak;
          }
          s += indent + "</" + this.name + ">";
        } else if (options && options.html) {
          var whiteList = [
            "area",
            "base",
            "br",
            "col",
            "embed",
            "frame",
            "hr",
            "img",
            "input",
            "keygen",
            "link",
            "menuitem",
            "meta",
            "param",
            "source",
            "track",
            "wbr"
          ];
          if (whiteList.indexOf(this.name) !== -1) s += "/>";
          else s += "></" + this.name + ">";
        } else {
          s += "/>";
        }
        return s;
      };
      function XmlTextNode(text) {
        this.text = text;
      }
      XmlTextNode.prototype.toString = function(options) {
        return formatText(escapeXML(this.text), options);
      };
      XmlTextNode.prototype.toStringWithIndent = function(indent, options) {
        return indent + this.toString(options);
      };
      function XmlCDataNode(cdata) {
        this.cdata = cdata;
      }
      XmlCDataNode.prototype.toString = function(options) {
        return "<![CDATA[" + formatText(this.cdata, options) + "]]>";
      };
      XmlCDataNode.prototype.toStringWithIndent = function(indent, options) {
        return indent + this.toString(options);
      };
      function XmlCommentNode(comment) {
        this.comment = comment;
      }
      XmlCommentNode.prototype.toString = function(options) {
        return "<!--" + formatText(escapeXML(this.comment), options) + "-->";
      };
      XmlCommentNode.prototype.toStringWithIndent = function(indent, options) {
        return indent + this.toString(options);
      };
      XmlElement.prototype.type = "element";
      XmlTextNode.prototype.type = "text";
      XmlCDataNode.prototype.type = "cdata";
      XmlCommentNode.prototype.type = "comment";
      function XmlDocument2(xml2) {
        xml2 && (xml2 = xml2.toString().trim());
        if (!xml2) throw new Error("No XML to parse!");
        this.doctype = "";
        this.parser = sax.parser(true);
        addParserEvents(this.parser);
        delegates = [this];
        this.parser.write(xml2);
        delete this.parser;
      }
      extend(XmlDocument2.prototype, XmlElement.prototype);
      XmlDocument2.prototype._opentag = function(tag) {
        if (typeof this.children === "undefined")
          XmlElement.call(this, tag);
        else XmlElement.prototype._opentag.apply(this, arguments);
      };
      XmlDocument2.prototype._doctype = function(doctype) {
        this.doctype += doctype;
      };
      var delegates = null;
      function addParserEvents(parser) {
        parser.onopentag = parser_opentag;
        parser.onclosetag = parser_closetag;
        parser.ontext = parser_text;
        parser.oncdata = parser_cdata;
        parser.oncomment = parser_comment;
        parser.ondoctype = parser_doctype;
        parser.onerror = parser_error;
      }
      function parser_opentag() {
        delegates[0] && delegates[0]._opentag.apply(delegates[0], arguments);
      }
      function parser_closetag() {
        delegates[0] && delegates[0]._closetag.apply(delegates[0], arguments);
      }
      function parser_text() {
        delegates[0] && delegates[0]._text.apply(delegates[0], arguments);
      }
      function parser_cdata() {
        delegates[0] && delegates[0]._cdata.apply(delegates[0], arguments);
      }
      function parser_comment() {
        delegates[0] && delegates[0]._comment.apply(delegates[0], arguments);
      }
      function parser_doctype() {
        delegates[0] && delegates[0]._doctype.apply(delegates[0], arguments);
      }
      function parser_error() {
        delegates[0] && delegates[0]._error.apply(delegates[0], arguments);
      }
      function extend(destination, source2) {
        for (var prop in source2)
          if (source2.hasOwnProperty(prop)) destination[prop] = source2[prop];
      }
      function escapeXML(value) {
        return value.toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&apos;").replace(/"/g, "&quot;");
      }
      function formatText(text, options) {
        var finalText = text;
        if (options && options.trimmed && text.length > 25) {
          finalText = finalText.substring(0, 25).trim() + "\u2026";
        }
        if (!(options && options.preserveWhitespace)) {
          finalText = finalText.trim();
        }
        return finalText;
      }
      if (typeof module2 !== "undefined" && module2.exports && !global.xmldocAssumeBrowser) {
        module2.exports.XmlDocument = XmlDocument2;
        module2.exports.XmlElement = XmlElement;
        module2.exports.XmlTextNode = XmlTextNode;
        module2.exports.XmlCDataNode = XmlCDataNode;
        module2.exports.XmlCommentNode = XmlCommentNode;
      } else {
        this.XmlDocument = XmlDocument2;
        this.XmlElement = XmlElement;
        this.XmlTextNode = XmlTextNode;
        this.XmlCDataNode = XmlCDataNode;
        this.XmlCommentNode = XmlCommentNode;
      }
    })();
  }
});

// node_modules/xmldoc/index.js
var require_xmldoc2 = __commonJS({
  "node_modules/xmldoc/index.js"(exports2, module2) {
    module2.exports = require_xmldoc();
  }
});

// node_modules/bluebird/js/release/es5.js
var require_es5 = __commonJS({
  "node_modules/bluebird/js/release/es5.js"(exports2, module2) {
    var isES5 = (function() {
      "use strict";
      return this === void 0;
    })();
    if (isES5) {
      module2.exports = {
        freeze: Object.freeze,
        defineProperty: Object.defineProperty,
        getDescriptor: Object.getOwnPropertyDescriptor,
        keys: Object.keys,
        names: Object.getOwnPropertyNames,
        getPrototypeOf: Object.getPrototypeOf,
        isArray: Array.isArray,
        isES5,
        propertyIsWritable: function(obj2, prop) {
          var descriptor = Object.getOwnPropertyDescriptor(obj2, prop);
          return !!(!descriptor || descriptor.writable || descriptor.set);
        }
      };
    } else {
      has = {}.hasOwnProperty;
      str = {}.toString;
      proto = {}.constructor.prototype;
      ObjectKeys = function(o) {
        var ret2 = [];
        for (var key in o) {
          if (has.call(o, key)) {
            ret2.push(key);
          }
        }
        return ret2;
      };
      ObjectGetDescriptor = function(o, key) {
        return { value: o[key] };
      };
      ObjectDefineProperty = function(o, key, desc) {
        o[key] = desc.value;
        return o;
      };
      ObjectFreeze = function(obj2) {
        return obj2;
      };
      ObjectGetPrototypeOf = function(obj2) {
        try {
          return Object(obj2).constructor.prototype;
        } catch (e) {
          return proto;
        }
      };
      ArrayIsArray = function(obj2) {
        try {
          return str.call(obj2) === "[object Array]";
        } catch (e) {
          return false;
        }
      };
      module2.exports = {
        isArray: ArrayIsArray,
        keys: ObjectKeys,
        names: ObjectKeys,
        defineProperty: ObjectDefineProperty,
        getDescriptor: ObjectGetDescriptor,
        freeze: ObjectFreeze,
        getPrototypeOf: ObjectGetPrototypeOf,
        isES5,
        propertyIsWritable: function() {
          return true;
        }
      };
    }
    var has;
    var str;
    var proto;
    var ObjectKeys;
    var ObjectGetDescriptor;
    var ObjectDefineProperty;
    var ObjectFreeze;
    var ObjectGetPrototypeOf;
    var ArrayIsArray;
  }
});

// node_modules/bluebird/js/release/util.js
var require_util2 = __commonJS({
  "node_modules/bluebird/js/release/util.js"(exports, module) {
    "use strict";
    var es5 = require_es5();
    var canEvaluate = typeof navigator == "undefined";
    var errorObj = { e: {} };
    var tryCatchTarget;
    var globalObject = typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : exports !== void 0 ? exports : null;
    function tryCatcher() {
      try {
        var target = tryCatchTarget;
        tryCatchTarget = null;
        return target.apply(this, arguments);
      } catch (e) {
        errorObj.e = e;
        return errorObj;
      }
    }
    function tryCatch(fn) {
      tryCatchTarget = fn;
      return tryCatcher;
    }
    var inherits = function(Child, Parent) {
      var hasProp = {}.hasOwnProperty;
      function T() {
        this.constructor = Child;
        this.constructor$ = Parent;
        for (var propertyName in Parent.prototype) {
          if (hasProp.call(Parent.prototype, propertyName) && propertyName.charAt(propertyName.length - 1) !== "$") {
            this[propertyName + "$"] = Parent.prototype[propertyName];
          }
        }
      }
      T.prototype = Parent.prototype;
      Child.prototype = new T();
      return Child.prototype;
    };
    function isPrimitive(val) {
      return val == null || val === true || val === false || typeof val === "string" || typeof val === "number";
    }
    function isObject(value) {
      return typeof value === "function" || typeof value === "object" && value !== null;
    }
    function maybeWrapAsError(maybeError) {
      if (!isPrimitive(maybeError)) return maybeError;
      return new Error(safeToString(maybeError));
    }
    function withAppended(target, appendee) {
      var len = target.length;
      var ret2 = new Array(len + 1);
      var i;
      for (i = 0; i < len; ++i) {
        ret2[i] = target[i];
      }
      ret2[i] = appendee;
      return ret2;
    }
    function getDataPropertyOrDefault(obj2, key, defaultValue) {
      if (es5.isES5) {
        var desc = Object.getOwnPropertyDescriptor(obj2, key);
        if (desc != null) {
          return desc.get == null && desc.set == null ? desc.value : defaultValue;
        }
      } else {
        return {}.hasOwnProperty.call(obj2, key) ? obj2[key] : void 0;
      }
    }
    function notEnumerableProp(obj2, name, value) {
      if (isPrimitive(obj2)) return obj2;
      var descriptor = {
        value,
        configurable: true,
        enumerable: false,
        writable: true
      };
      es5.defineProperty(obj2, name, descriptor);
      return obj2;
    }
    function thrower(r) {
      throw r;
    }
    var inheritedDataKeys = (function() {
      var excludedPrototypes = [
        Array.prototype,
        Object.prototype,
        Function.prototype
      ];
      var isExcludedProto = function(val) {
        for (var i = 0; i < excludedPrototypes.length; ++i) {
          if (excludedPrototypes[i] === val) {
            return true;
          }
        }
        return false;
      };
      if (es5.isES5) {
        var getKeys = Object.getOwnPropertyNames;
        return function(obj2) {
          var ret2 = [];
          var visitedKeys = /* @__PURE__ */ Object.create(null);
          while (obj2 != null && !isExcludedProto(obj2)) {
            var keys;
            try {
              keys = getKeys(obj2);
            } catch (e) {
              return ret2;
            }
            for (var i = 0; i < keys.length; ++i) {
              var key = keys[i];
              if (visitedKeys[key]) continue;
              visitedKeys[key] = true;
              var desc = Object.getOwnPropertyDescriptor(obj2, key);
              if (desc != null && desc.get == null && desc.set == null) {
                ret2.push(key);
              }
            }
            obj2 = es5.getPrototypeOf(obj2);
          }
          return ret2;
        };
      } else {
        var hasProp = {}.hasOwnProperty;
        return function(obj2) {
          if (isExcludedProto(obj2)) return [];
          var ret2 = [];
          enumeration: for (var key in obj2) {
            if (hasProp.call(obj2, key)) {
              ret2.push(key);
            } else {
              for (var i = 0; i < excludedPrototypes.length; ++i) {
                if (hasProp.call(excludedPrototypes[i], key)) {
                  continue enumeration;
                }
              }
              ret2.push(key);
            }
          }
          return ret2;
        };
      }
    })();
    var thisAssignmentPattern = /this\s*\.\s*\S+\s*=/;
    function isClass(fn) {
      try {
        if (typeof fn === "function") {
          var keys = es5.names(fn.prototype);
          var hasMethods = es5.isES5 && keys.length > 1;
          var hasMethodsOtherThanConstructor = keys.length > 0 && !(keys.length === 1 && keys[0] === "constructor");
          var hasThisAssignmentAndStaticMethods = thisAssignmentPattern.test(fn + "") && es5.names(fn).length > 0;
          if (hasMethods || hasMethodsOtherThanConstructor || hasThisAssignmentAndStaticMethods) {
            return true;
          }
        }
        return false;
      } catch (e) {
        return false;
      }
    }
    function toFastProperties(obj) {
      function FakeConstructor() {
      }
      FakeConstructor.prototype = obj;
      var receiver = new FakeConstructor();
      function ic() {
        return typeof receiver.foo;
      }
      ic();
      ic();
      return obj;
      eval(obj);
    }
    var rident = /^[a-z$_][a-z$_0-9]*$/i;
    function isIdentifier(str) {
      return rident.test(str);
    }
    function filledRange(count, prefix, suffix) {
      var ret2 = new Array(count);
      for (var i = 0; i < count; ++i) {
        ret2[i] = prefix + i + suffix;
      }
      return ret2;
    }
    function safeToString(obj2) {
      try {
        return obj2 + "";
      } catch (e) {
        return "[no string representation]";
      }
    }
    function isError(obj2) {
      return obj2 instanceof Error || obj2 !== null && typeof obj2 === "object" && typeof obj2.message === "string" && typeof obj2.name === "string";
    }
    function markAsOriginatingFromRejection(e) {
      try {
        notEnumerableProp(e, "isOperational", true);
      } catch (ignore) {
      }
    }
    function originatesFromRejection(e) {
      if (e == null) return false;
      return e instanceof Error["__BluebirdErrorTypes__"].OperationalError || e["isOperational"] === true;
    }
    function canAttachTrace(obj2) {
      return isError(obj2) && es5.propertyIsWritable(obj2, "stack");
    }
    var ensureErrorObject = (function() {
      if (!("stack" in new Error())) {
        return function(value) {
          if (canAttachTrace(value)) return value;
          try {
            throw new Error(safeToString(value));
          } catch (err) {
            return err;
          }
        };
      } else {
        return function(value) {
          if (canAttachTrace(value)) return value;
          return new Error(safeToString(value));
        };
      }
    })();
    function classString(obj2) {
      return {}.toString.call(obj2);
    }
    function copyDescriptors(from, to, filter) {
      var keys = es5.names(from);
      for (var i = 0; i < keys.length; ++i) {
        var key = keys[i];
        if (filter(key)) {
          try {
            es5.defineProperty(to, key, es5.getDescriptor(from, key));
          } catch (ignore) {
          }
        }
      }
    }
    var asArray = function(v) {
      if (es5.isArray(v)) {
        return v;
      }
      return null;
    };
    if (typeof Symbol !== "undefined" && Symbol.iterator) {
      ArrayFrom = typeof Array.from === "function" ? function(v) {
        return Array.from(v);
      } : function(v) {
        var ret2 = [];
        var it = v[Symbol.iterator]();
        var itResult;
        while (!(itResult = it.next()).done) {
          ret2.push(itResult.value);
        }
        return ret2;
      };
      asArray = function(v) {
        if (es5.isArray(v)) {
          return v;
        } else if (v != null && typeof v[Symbol.iterator] === "function") {
          return ArrayFrom(v);
        }
        return null;
      };
    }
    var ArrayFrom;
    var isNode = typeof process !== "undefined" && classString(process).toLowerCase() === "[object process]";
    var hasEnvVariables = typeof process !== "undefined" && typeof process.env !== "undefined";
    function env(key) {
      return hasEnvVariables ? process.env[key] : void 0;
    }
    function getNativePromise() {
      if (typeof Promise === "function") {
        try {
          var promise = new Promise(function() {
          });
          if (classString(promise) === "[object Promise]") {
            return Promise;
          }
        } catch (e) {
        }
      }
    }
    var reflectHandler;
    function contextBind(ctx, cb) {
      if (ctx === null || typeof cb !== "function" || cb === reflectHandler) {
        return cb;
      }
      if (ctx.domain !== null) {
        cb = ctx.domain.bind(cb);
      }
      var async = ctx.async;
      if (async !== null) {
        var old = cb;
        cb = function() {
          var $_len = arguments.length + 2;
          var args = new Array($_len);
          for (var $_i = 2; $_i < $_len; ++$_i) {
            args[$_i] = arguments[$_i - 2];
          }
          ;
          args[0] = old;
          args[1] = this;
          return async.runInAsyncScope.apply(async, args);
        };
      }
      return cb;
    }
    var ret = {
      setReflectHandler: function(fn) {
        reflectHandler = fn;
      },
      isClass,
      isIdentifier,
      inheritedDataKeys,
      getDataPropertyOrDefault,
      thrower,
      isArray: es5.isArray,
      asArray,
      notEnumerableProp,
      isPrimitive,
      isObject,
      isError,
      canEvaluate,
      errorObj,
      tryCatch,
      inherits,
      withAppended,
      maybeWrapAsError,
      toFastProperties,
      filledRange,
      toString: safeToString,
      canAttachTrace,
      ensureErrorObject,
      originatesFromRejection,
      markAsOriginatingFromRejection,
      classString,
      copyDescriptors,
      isNode,
      hasEnvVariables,
      env,
      global: globalObject,
      getNativePromise,
      contextBind
    };
    ret.isRecentNode = ret.isNode && (function() {
      var version;
      if (process.versions && process.versions.node) {
        version = process.versions.node.split(".").map(Number);
      } else if (process.version) {
        version = process.version.split(".").map(Number);
      }
      return version[0] === 0 && version[1] > 10 || version[0] > 0;
    })();
    ret.nodeSupportsAsyncResource = ret.isNode && (function() {
      var supportsAsync = false;
      try {
        var res = require("async_hooks").AsyncResource;
        supportsAsync = typeof res.prototype.runInAsyncScope === "function";
      } catch (e) {
        supportsAsync = false;
      }
      return supportsAsync;
    })();
    if (ret.isNode) ret.toFastProperties(process);
    try {
      throw new Error();
    } catch (e) {
      ret.lastLineError = e;
    }
    module.exports = ret;
  }
});

// node_modules/bluebird/js/release/schedule.js
var require_schedule = __commonJS({
  "node_modules/bluebird/js/release/schedule.js"(exports2, module2) {
    "use strict";
    var util = require_util2();
    var schedule;
    var noAsyncScheduler = function() {
      throw new Error("No async scheduler available\n\n    See http://goo.gl/MqrFmX\n");
    };
    var NativePromise = util.getNativePromise();
    if (util.isNode && typeof MutationObserver === "undefined") {
      GlobalSetImmediate = global.setImmediate;
      ProcessNextTick = process.nextTick;
      schedule = util.isRecentNode ? function(fn) {
        GlobalSetImmediate.call(global, fn);
      } : function(fn) {
        ProcessNextTick.call(process, fn);
      };
    } else if (typeof NativePromise === "function" && typeof NativePromise.resolve === "function") {
      nativePromise = NativePromise.resolve();
      schedule = function(fn) {
        nativePromise.then(fn);
      };
    } else if (typeof MutationObserver !== "undefined" && !(typeof window !== "undefined" && window.navigator && (window.navigator.standalone || window.cordova)) && "classList" in document.documentElement) {
      schedule = (function() {
        var div = document.createElement("div");
        var opts = { attributes: true };
        var toggleScheduled = false;
        var div2 = document.createElement("div");
        var o2 = new MutationObserver(function() {
          div.classList.toggle("foo");
          toggleScheduled = false;
        });
        o2.observe(div2, opts);
        var scheduleToggle = function() {
          if (toggleScheduled) return;
          toggleScheduled = true;
          div2.classList.toggle("foo");
        };
        return function schedule2(fn) {
          var o = new MutationObserver(function() {
            o.disconnect();
            fn();
          });
          o.observe(div, opts);
          scheduleToggle();
        };
      })();
    } else if (typeof setImmediate !== "undefined") {
      schedule = function(fn) {
        setImmediate(fn);
      };
    } else if (typeof setTimeout !== "undefined") {
      schedule = function(fn) {
        setTimeout(fn, 0);
      };
    } else {
      schedule = noAsyncScheduler;
    }
    var GlobalSetImmediate;
    var ProcessNextTick;
    var nativePromise;
    module2.exports = schedule;
  }
});

// node_modules/bluebird/js/release/queue.js
var require_queue = __commonJS({
  "node_modules/bluebird/js/release/queue.js"(exports2, module2) {
    "use strict";
    function arrayMove(src, srcIndex, dst, dstIndex, len) {
      for (var j = 0; j < len; ++j) {
        dst[j + dstIndex] = src[j + srcIndex];
        src[j + srcIndex] = void 0;
      }
    }
    function Queue(capacity) {
      this._capacity = capacity;
      this._length = 0;
      this._front = 0;
    }
    Queue.prototype._willBeOverCapacity = function(size) {
      return this._capacity < size;
    };
    Queue.prototype._pushOne = function(arg) {
      var length = this.length();
      this._checkCapacity(length + 1);
      var i = this._front + length & this._capacity - 1;
      this[i] = arg;
      this._length = length + 1;
    };
    Queue.prototype.push = function(fn, receiver2, arg) {
      var length = this.length() + 3;
      if (this._willBeOverCapacity(length)) {
        this._pushOne(fn);
        this._pushOne(receiver2);
        this._pushOne(arg);
        return;
      }
      var j = this._front + length - 3;
      this._checkCapacity(length);
      var wrapMask = this._capacity - 1;
      this[j + 0 & wrapMask] = fn;
      this[j + 1 & wrapMask] = receiver2;
      this[j + 2 & wrapMask] = arg;
      this._length = length;
    };
    Queue.prototype.shift = function() {
      var front = this._front, ret2 = this[front];
      this[front] = void 0;
      this._front = front + 1 & this._capacity - 1;
      this._length--;
      return ret2;
    };
    Queue.prototype.length = function() {
      return this._length;
    };
    Queue.prototype._checkCapacity = function(size) {
      if (this._capacity < size) {
        this._resizeTo(this._capacity << 1);
      }
    };
    Queue.prototype._resizeTo = function(capacity) {
      var oldCapacity = this._capacity;
      this._capacity = capacity;
      var front = this._front;
      var length = this._length;
      var moveItemsCount = front + length & oldCapacity - 1;
      arrayMove(this, 0, this, oldCapacity, moveItemsCount);
    };
    module2.exports = Queue;
  }
});

// node_modules/bluebird/js/release/async.js
var require_async2 = __commonJS({
  "node_modules/bluebird/js/release/async.js"(exports2, module2) {
    "use strict";
    var firstLineError;
    try {
      throw new Error();
    } catch (e) {
      firstLineError = e;
    }
    var schedule = require_schedule();
    var Queue = require_queue();
    function Async() {
      this._customScheduler = false;
      this._isTickUsed = false;
      this._lateQueue = new Queue(16);
      this._normalQueue = new Queue(16);
      this._haveDrainedQueues = false;
      var self2 = this;
      this.drainQueues = function() {
        self2._drainQueues();
      };
      this._schedule = schedule;
    }
    Async.prototype.setScheduler = function(fn) {
      var prev = this._schedule;
      this._schedule = fn;
      this._customScheduler = true;
      return prev;
    };
    Async.prototype.hasCustomScheduler = function() {
      return this._customScheduler;
    };
    Async.prototype.haveItemsQueued = function() {
      return this._isTickUsed || this._haveDrainedQueues;
    };
    Async.prototype.fatalError = function(e, isNode2) {
      if (isNode2) {
        process.stderr.write("Fatal " + (e instanceof Error ? e.stack : e) + "\n");
        process.exit(2);
      } else {
        this.throwLater(e);
      }
    };
    Async.prototype.throwLater = function(fn, arg) {
      if (arguments.length === 1) {
        arg = fn;
        fn = function() {
          throw arg;
        };
      }
      if (typeof setTimeout !== "undefined") {
        setTimeout(function() {
          fn(arg);
        }, 0);
      } else try {
        this._schedule(function() {
          fn(arg);
        });
      } catch (e) {
        throw new Error("No async scheduler available\n\n    See http://goo.gl/MqrFmX\n");
      }
    };
    function AsyncInvokeLater(fn, receiver2, arg) {
      this._lateQueue.push(fn, receiver2, arg);
      this._queueTick();
    }
    function AsyncInvoke(fn, receiver2, arg) {
      this._normalQueue.push(fn, receiver2, arg);
      this._queueTick();
    }
    function AsyncSettlePromises(promise) {
      this._normalQueue._pushOne(promise);
      this._queueTick();
    }
    Async.prototype.invokeLater = AsyncInvokeLater;
    Async.prototype.invoke = AsyncInvoke;
    Async.prototype.settlePromises = AsyncSettlePromises;
    function _drainQueue(queue) {
      while (queue.length() > 0) {
        _drainQueueStep(queue);
      }
    }
    function _drainQueueStep(queue) {
      var fn = queue.shift();
      if (typeof fn !== "function") {
        fn._settlePromises();
      } else {
        var receiver2 = queue.shift();
        var arg = queue.shift();
        fn.call(receiver2, arg);
      }
    }
    Async.prototype._drainQueues = function() {
      _drainQueue(this._normalQueue);
      this._reset();
      this._haveDrainedQueues = true;
      _drainQueue(this._lateQueue);
    };
    Async.prototype._queueTick = function() {
      if (!this._isTickUsed) {
        this._isTickUsed = true;
        this._schedule(this.drainQueues);
      }
    };
    Async.prototype._reset = function() {
      this._isTickUsed = false;
    };
    module2.exports = Async;
    module2.exports.firstLineError = firstLineError;
  }
});

// node_modules/bluebird/js/release/errors.js
var require_errors2 = __commonJS({
  "node_modules/bluebird/js/release/errors.js"(exports2, module2) {
    "use strict";
    var es52 = require_es5();
    var Objectfreeze = es52.freeze;
    var util = require_util2();
    var inherits2 = util.inherits;
    var notEnumerableProp2 = util.notEnumerableProp;
    function subError(nameProperty, defaultMessage) {
      function SubError(message) {
        if (!(this instanceof SubError)) return new SubError(message);
        notEnumerableProp2(
          this,
          "message",
          typeof message === "string" ? message : defaultMessage
        );
        notEnumerableProp2(this, "name", nameProperty);
        if (Error.captureStackTrace) {
          Error.captureStackTrace(this, this.constructor);
        } else {
          Error.call(this);
        }
      }
      inherits2(SubError, Error);
      return SubError;
    }
    var _TypeError;
    var _RangeError;
    var Warning = subError("Warning", "warning");
    var CancellationError = subError("CancellationError", "cancellation error");
    var TimeoutError = subError("TimeoutError", "timeout error");
    var AggregateError = subError("AggregateError", "aggregate error");
    try {
      _TypeError = TypeError;
      _RangeError = RangeError;
    } catch (e) {
      _TypeError = subError("TypeError", "type error");
      _RangeError = subError("RangeError", "range error");
    }
    var methods = "join pop push shift unshift slice filter forEach some every map indexOf lastIndexOf reduce reduceRight sort reverse".split(" ");
    for (i = 0; i < methods.length; ++i) {
      if (typeof Array.prototype[methods[i]] === "function") {
        AggregateError.prototype[methods[i]] = Array.prototype[methods[i]];
      }
    }
    var i;
    es52.defineProperty(AggregateError.prototype, "length", {
      value: 0,
      configurable: false,
      writable: true,
      enumerable: true
    });
    AggregateError.prototype["isOperational"] = true;
    var level = 0;
    AggregateError.prototype.toString = function() {
      var indent = Array(level * 4 + 1).join(" ");
      var ret2 = "\n" + indent + "AggregateError of:\n";
      level++;
      indent = Array(level * 4 + 1).join(" ");
      for (var i2 = 0; i2 < this.length; ++i2) {
        var str = this[i2] === this ? "[Circular AggregateError]" : this[i2] + "";
        var lines = str.split("\n");
        for (var j = 0; j < lines.length; ++j) {
          lines[j] = indent + lines[j];
        }
        str = lines.join("\n");
        ret2 += str + "\n";
      }
      level--;
      return ret2;
    };
    function OperationalError(message) {
      if (!(this instanceof OperationalError))
        return new OperationalError(message);
      notEnumerableProp2(this, "name", "OperationalError");
      notEnumerableProp2(this, "message", message);
      this.cause = message;
      this["isOperational"] = true;
      if (message instanceof Error) {
        notEnumerableProp2(this, "message", message.message);
        notEnumerableProp2(this, "stack", message.stack);
      } else if (Error.captureStackTrace) {
        Error.captureStackTrace(this, this.constructor);
      }
    }
    inherits2(OperationalError, Error);
    var errorTypes = Error["__BluebirdErrorTypes__"];
    if (!errorTypes) {
      errorTypes = Objectfreeze({
        CancellationError,
        TimeoutError,
        OperationalError,
        RejectionError: OperationalError,
        AggregateError
      });
      es52.defineProperty(Error, "__BluebirdErrorTypes__", {
        value: errorTypes,
        writable: false,
        enumerable: false,
        configurable: false
      });
    }
    module2.exports = {
      Error,
      TypeError: _TypeError,
      RangeError: _RangeError,
      CancellationError: errorTypes.CancellationError,
      OperationalError: errorTypes.OperationalError,
      TimeoutError: errorTypes.TimeoutError,
      AggregateError: errorTypes.AggregateError,
      Warning
    };
  }
});

// node_modules/bluebird/js/release/thenables.js
var require_thenables = __commonJS({
  "node_modules/bluebird/js/release/thenables.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL) {
      var util = require_util2();
      var errorObj2 = util.errorObj;
      var isObject2 = util.isObject;
      function tryConvertToPromise(obj2, context) {
        if (isObject2(obj2)) {
          if (obj2 instanceof Promise2) return obj2;
          var then = getThen(obj2);
          if (then === errorObj2) {
            if (context) context._pushContext();
            var ret2 = Promise2.reject(then.e);
            if (context) context._popContext();
            return ret2;
          } else if (typeof then === "function") {
            if (isAnyBluebirdPromise(obj2)) {
              var ret2 = new Promise2(INTERNAL);
              obj2._then(
                ret2._fulfill,
                ret2._reject,
                void 0,
                ret2,
                null
              );
              return ret2;
            }
            return doThenable(obj2, then, context);
          }
        }
        return obj2;
      }
      function doGetThen(obj2) {
        return obj2.then;
      }
      function getThen(obj2) {
        try {
          return doGetThen(obj2);
        } catch (e) {
          errorObj2.e = e;
          return errorObj2;
        }
      }
      var hasProp = {}.hasOwnProperty;
      function isAnyBluebirdPromise(obj2) {
        try {
          return hasProp.call(obj2, "_promise0");
        } catch (e) {
          return false;
        }
      }
      function doThenable(x, then, context) {
        var promise = new Promise2(INTERNAL);
        var ret2 = promise;
        if (context) context._pushContext();
        promise._captureStackTrace();
        if (context) context._popContext();
        var synchronous = true;
        var result = util.tryCatch(then).call(x, resolve2, reject2);
        synchronous = false;
        if (promise && result === errorObj2) {
          promise._rejectCallback(result.e, true, true);
          promise = null;
        }
        function resolve2(value) {
          if (!promise) return;
          promise._resolveCallback(value);
          promise = null;
        }
        function reject2(reason) {
          if (!promise) return;
          promise._rejectCallback(reason, synchronous, true);
          promise = null;
        }
        return ret2;
      }
      return tryConvertToPromise;
    };
  }
});

// node_modules/bluebird/js/release/promise_array.js
var require_promise_array = __commonJS({
  "node_modules/bluebird/js/release/promise_array.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL, tryConvertToPromise, apiRejection, Proxyable) {
      var util = require_util2();
      var isArray = util.isArray;
      function toResolutionValue(val) {
        switch (val) {
          case -2:
            return [];
          case -3:
            return {};
          case -6:
            return /* @__PURE__ */ new Map();
        }
      }
      function PromiseArray(values) {
        var promise = this._promise = new Promise2(INTERNAL);
        if (values instanceof Promise2) {
          promise._propagateFrom(values, 3);
          values.suppressUnhandledRejections();
        }
        promise._setOnCancel(this);
        this._values = values;
        this._length = 0;
        this._totalResolved = 0;
        this._init(void 0, -2);
      }
      util.inherits(PromiseArray, Proxyable);
      PromiseArray.prototype.length = function() {
        return this._length;
      };
      PromiseArray.prototype.promise = function() {
        return this._promise;
      };
      PromiseArray.prototype._init = function init(_, resolveValueIfEmpty) {
        var values = tryConvertToPromise(this._values, this._promise);
        if (values instanceof Promise2) {
          values = values._target();
          var bitField = values._bitField;
          ;
          this._values = values;
          if ((bitField & 50397184) === 0) {
            this._promise._setAsyncGuaranteed();
            return values._then(
              init,
              this._reject,
              void 0,
              this,
              resolveValueIfEmpty
            );
          } else if ((bitField & 33554432) !== 0) {
            values = values._value();
          } else if ((bitField & 16777216) !== 0) {
            return this._reject(values._reason());
          } else {
            return this._cancel();
          }
        }
        values = util.asArray(values);
        if (values === null) {
          var err = apiRejection(
            "expecting an array or an iterable object but got " + util.classString(values)
          ).reason();
          this._promise._rejectCallback(err, false);
          return;
        }
        if (values.length === 0) {
          if (resolveValueIfEmpty === -5) {
            this._resolveEmptyArray();
          } else {
            this._resolve(toResolutionValue(resolveValueIfEmpty));
          }
          return;
        }
        this._iterate(values);
      };
      PromiseArray.prototype._iterate = function(values) {
        var len = this.getActualLength(values.length);
        this._length = len;
        this._values = this.shouldCopyValues() ? new Array(len) : this._values;
        var result = this._promise;
        var isResolved = false;
        var bitField = null;
        for (var i = 0; i < len; ++i) {
          var maybePromise = tryConvertToPromise(values[i], result);
          if (maybePromise instanceof Promise2) {
            maybePromise = maybePromise._target();
            bitField = maybePromise._bitField;
          } else {
            bitField = null;
          }
          if (isResolved) {
            if (bitField !== null) {
              maybePromise.suppressUnhandledRejections();
            }
          } else if (bitField !== null) {
            if ((bitField & 50397184) === 0) {
              maybePromise._proxy(this, i);
              this._values[i] = maybePromise;
            } else if ((bitField & 33554432) !== 0) {
              isResolved = this._promiseFulfilled(maybePromise._value(), i);
            } else if ((bitField & 16777216) !== 0) {
              isResolved = this._promiseRejected(maybePromise._reason(), i);
            } else {
              isResolved = this._promiseCancelled(i);
            }
          } else {
            isResolved = this._promiseFulfilled(maybePromise, i);
          }
        }
        if (!isResolved) result._setAsyncGuaranteed();
      };
      PromiseArray.prototype._isResolved = function() {
        return this._values === null;
      };
      PromiseArray.prototype._resolve = function(value) {
        this._values = null;
        this._promise._fulfill(value);
      };
      PromiseArray.prototype._cancel = function() {
        if (this._isResolved() || !this._promise._isCancellable()) return;
        this._values = null;
        this._promise._cancel();
      };
      PromiseArray.prototype._reject = function(reason) {
        this._values = null;
        this._promise._rejectCallback(reason, false);
      };
      PromiseArray.prototype._promiseFulfilled = function(value, index) {
        this._values[index] = value;
        var totalResolved = ++this._totalResolved;
        if (totalResolved >= this._length) {
          this._resolve(this._values);
          return true;
        }
        return false;
      };
      PromiseArray.prototype._promiseCancelled = function() {
        this._cancel();
        return true;
      };
      PromiseArray.prototype._promiseRejected = function(reason) {
        this._totalResolved++;
        this._reject(reason);
        return true;
      };
      PromiseArray.prototype._resultCancelled = function() {
        if (this._isResolved()) return;
        var values = this._values;
        this._cancel();
        if (values instanceof Promise2) {
          values.cancel();
        } else {
          for (var i = 0; i < values.length; ++i) {
            if (values[i] instanceof Promise2) {
              values[i].cancel();
            }
          }
        }
      };
      PromiseArray.prototype.shouldCopyValues = function() {
        return true;
      };
      PromiseArray.prototype.getActualLength = function(len) {
        return len;
      };
      return PromiseArray;
    };
  }
});

// node_modules/bluebird/js/release/context.js
var require_context = __commonJS({
  "node_modules/bluebird/js/release/context.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2) {
      var longStackTraces = false;
      var contextStack = [];
      Promise2.prototype._promiseCreated = function() {
      };
      Promise2.prototype._pushContext = function() {
      };
      Promise2.prototype._popContext = function() {
        return null;
      };
      Promise2._peekContext = Promise2.prototype._peekContext = function() {
      };
      function Context() {
        this._trace = new Context.CapturedTrace(peekContext());
      }
      Context.prototype._pushContext = function() {
        if (this._trace !== void 0) {
          this._trace._promiseCreated = null;
          contextStack.push(this._trace);
        }
      };
      Context.prototype._popContext = function() {
        if (this._trace !== void 0) {
          var trace = contextStack.pop();
          var ret2 = trace._promiseCreated;
          trace._promiseCreated = null;
          return ret2;
        }
        return null;
      };
      function createContext() {
        if (longStackTraces) return new Context();
      }
      function peekContext() {
        var lastIndex = contextStack.length - 1;
        if (lastIndex >= 0) {
          return contextStack[lastIndex];
        }
        return void 0;
      }
      Context.CapturedTrace = null;
      Context.create = createContext;
      Context.deactivateLongStackTraces = function() {
      };
      Context.activateLongStackTraces = function() {
        var Promise_pushContext = Promise2.prototype._pushContext;
        var Promise_popContext = Promise2.prototype._popContext;
        var Promise_PeekContext = Promise2._peekContext;
        var Promise_peekContext = Promise2.prototype._peekContext;
        var Promise_promiseCreated = Promise2.prototype._promiseCreated;
        Context.deactivateLongStackTraces = function() {
          Promise2.prototype._pushContext = Promise_pushContext;
          Promise2.prototype._popContext = Promise_popContext;
          Promise2._peekContext = Promise_PeekContext;
          Promise2.prototype._peekContext = Promise_peekContext;
          Promise2.prototype._promiseCreated = Promise_promiseCreated;
          longStackTraces = false;
        };
        longStackTraces = true;
        Promise2.prototype._pushContext = Context.prototype._pushContext;
        Promise2.prototype._popContext = Context.prototype._popContext;
        Promise2._peekContext = Promise2.prototype._peekContext = peekContext;
        Promise2.prototype._promiseCreated = function() {
          var ctx = this._peekContext();
          if (ctx && ctx._promiseCreated == null) ctx._promiseCreated = this;
        };
      };
      return Context;
    };
  }
});

// node_modules/bluebird/js/release/debuggability.js
var require_debuggability = __commonJS({
  "node_modules/bluebird/js/release/debuggability.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, Context, enableAsyncHooks, disableAsyncHooks) {
      var async = Promise2._async;
      var Warning = require_errors2().Warning;
      var util = require_util2();
      var es52 = require_es5();
      var canAttachTrace2 = util.canAttachTrace;
      var unhandledRejectionHandled;
      var possiblyUnhandledRejection;
      var bluebirdFramePattern = /[\\\/]bluebird[\\\/]js[\\\/](release|debug|instrumented)/;
      var nodeFramePattern = /\((?:timers\.js):\d+:\d+\)/;
      var parseLinePattern = /[\/<\(](.+?):(\d+):(\d+)\)?\s*$/;
      var stackFramePattern = null;
      var formatStack = null;
      var indentStackFrames = false;
      var printWarning;
      var debugging = !!(util.env("BLUEBIRD_DEBUG") != 0 && (util.env("BLUEBIRD_DEBUG") || util.env("NODE_ENV") === "development"));
      var warnings = !!(util.env("BLUEBIRD_WARNINGS") != 0 && (debugging || util.env("BLUEBIRD_WARNINGS")));
      var longStackTraces = !!(util.env("BLUEBIRD_LONG_STACK_TRACES") != 0 && (debugging || util.env("BLUEBIRD_LONG_STACK_TRACES")));
      var wForgottenReturn = util.env("BLUEBIRD_W_FORGOTTEN_RETURN") != 0 && (warnings || !!util.env("BLUEBIRD_W_FORGOTTEN_RETURN"));
      var deferUnhandledRejectionCheck;
      (function() {
        var promises = [];
        function unhandledRejectionCheck() {
          for (var i = 0; i < promises.length; ++i) {
            promises[i]._notifyUnhandledRejection();
          }
          unhandledRejectionClear();
        }
        function unhandledRejectionClear() {
          promises.length = 0;
        }
        deferUnhandledRejectionCheck = function(promise) {
          promises.push(promise);
          setTimeout(unhandledRejectionCheck, 1);
        };
        es52.defineProperty(Promise2, "_unhandledRejectionCheck", {
          value: unhandledRejectionCheck
        });
        es52.defineProperty(Promise2, "_unhandledRejectionClear", {
          value: unhandledRejectionClear
        });
      })();
      Promise2.prototype.suppressUnhandledRejections = function() {
        var target = this._target();
        target._bitField = target._bitField & ~1048576 | 524288;
      };
      Promise2.prototype._ensurePossibleRejectionHandled = function() {
        if ((this._bitField & 524288) !== 0) return;
        this._setRejectionIsUnhandled();
        deferUnhandledRejectionCheck(this);
      };
      Promise2.prototype._notifyUnhandledRejectionIsHandled = function() {
        fireRejectionEvent(
          "rejectionHandled",
          unhandledRejectionHandled,
          void 0,
          this
        );
      };
      Promise2.prototype._setReturnedNonUndefined = function() {
        this._bitField = this._bitField | 268435456;
      };
      Promise2.prototype._returnedNonUndefined = function() {
        return (this._bitField & 268435456) !== 0;
      };
      Promise2.prototype._notifyUnhandledRejection = function() {
        if (this._isRejectionUnhandled()) {
          var reason = this._settledValue();
          this._setUnhandledRejectionIsNotified();
          fireRejectionEvent(
            "unhandledRejection",
            possiblyUnhandledRejection,
            reason,
            this
          );
        }
      };
      Promise2.prototype._setUnhandledRejectionIsNotified = function() {
        this._bitField = this._bitField | 262144;
      };
      Promise2.prototype._unsetUnhandledRejectionIsNotified = function() {
        this._bitField = this._bitField & ~262144;
      };
      Promise2.prototype._isUnhandledRejectionNotified = function() {
        return (this._bitField & 262144) > 0;
      };
      Promise2.prototype._setRejectionIsUnhandled = function() {
        this._bitField = this._bitField | 1048576;
      };
      Promise2.prototype._unsetRejectionIsUnhandled = function() {
        this._bitField = this._bitField & ~1048576;
        if (this._isUnhandledRejectionNotified()) {
          this._unsetUnhandledRejectionIsNotified();
          this._notifyUnhandledRejectionIsHandled();
        }
      };
      Promise2.prototype._isRejectionUnhandled = function() {
        return (this._bitField & 1048576) > 0;
      };
      Promise2.prototype._warn = function(message, shouldUseOwnTrace, promise) {
        return warn(message, shouldUseOwnTrace, promise || this);
      };
      Promise2.onPossiblyUnhandledRejection = function(fn) {
        var context = Promise2._getContext();
        possiblyUnhandledRejection = util.contextBind(context, fn);
      };
      Promise2.onUnhandledRejectionHandled = function(fn) {
        var context = Promise2._getContext();
        unhandledRejectionHandled = util.contextBind(context, fn);
      };
      var disableLongStackTraces = function() {
      };
      Promise2.longStackTraces = function() {
        if (async.haveItemsQueued() && !config.longStackTraces) {
          throw new Error("cannot enable long stack traces after promises have been created\n\n    See http://goo.gl/MqrFmX\n");
        }
        if (!config.longStackTraces && longStackTracesIsSupported()) {
          var Promise_captureStackTrace = Promise2.prototype._captureStackTrace;
          var Promise_attachExtraTrace = Promise2.prototype._attachExtraTrace;
          var Promise_dereferenceTrace = Promise2.prototype._dereferenceTrace;
          config.longStackTraces = true;
          disableLongStackTraces = function() {
            if (async.haveItemsQueued() && !config.longStackTraces) {
              throw new Error("cannot enable long stack traces after promises have been created\n\n    See http://goo.gl/MqrFmX\n");
            }
            Promise2.prototype._captureStackTrace = Promise_captureStackTrace;
            Promise2.prototype._attachExtraTrace = Promise_attachExtraTrace;
            Promise2.prototype._dereferenceTrace = Promise_dereferenceTrace;
            Context.deactivateLongStackTraces();
            config.longStackTraces = false;
          };
          Promise2.prototype._captureStackTrace = longStackTracesCaptureStackTrace;
          Promise2.prototype._attachExtraTrace = longStackTracesAttachExtraTrace;
          Promise2.prototype._dereferenceTrace = longStackTracesDereferenceTrace;
          Context.activateLongStackTraces();
        }
      };
      Promise2.hasLongStackTraces = function() {
        return config.longStackTraces && longStackTracesIsSupported();
      };
      var legacyHandlers = {
        unhandledrejection: {
          before: function() {
            var ret2 = util.global.onunhandledrejection;
            util.global.onunhandledrejection = null;
            return ret2;
          },
          after: function(fn) {
            util.global.onunhandledrejection = fn;
          }
        },
        rejectionhandled: {
          before: function() {
            var ret2 = util.global.onrejectionhandled;
            util.global.onrejectionhandled = null;
            return ret2;
          },
          after: function(fn) {
            util.global.onrejectionhandled = fn;
          }
        }
      };
      var fireDomEvent = (function() {
        var dispatch = function(legacy, e) {
          if (legacy) {
            var fn;
            try {
              fn = legacy.before();
              return !util.global.dispatchEvent(e);
            } finally {
              legacy.after(fn);
            }
          } else {
            return !util.global.dispatchEvent(e);
          }
        };
        try {
          if (typeof CustomEvent === "function") {
            var event = new CustomEvent("CustomEvent");
            util.global.dispatchEvent(event);
            return function(name, event2) {
              name = name.toLowerCase();
              var eventData = {
                detail: event2,
                cancelable: true
              };
              var domEvent = new CustomEvent(name, eventData);
              es52.defineProperty(
                domEvent,
                "promise",
                { value: event2.promise }
              );
              es52.defineProperty(
                domEvent,
                "reason",
                { value: event2.reason }
              );
              return dispatch(legacyHandlers[name], domEvent);
            };
          } else if (typeof Event === "function") {
            var event = new Event("CustomEvent");
            util.global.dispatchEvent(event);
            return function(name, event2) {
              name = name.toLowerCase();
              var domEvent = new Event(name, {
                cancelable: true
              });
              domEvent.detail = event2;
              es52.defineProperty(domEvent, "promise", { value: event2.promise });
              es52.defineProperty(domEvent, "reason", { value: event2.reason });
              return dispatch(legacyHandlers[name], domEvent);
            };
          } else {
            var event = document.createEvent("CustomEvent");
            event.initCustomEvent("testingtheevent", false, true, {});
            util.global.dispatchEvent(event);
            return function(name, event2) {
              name = name.toLowerCase();
              var domEvent = document.createEvent("CustomEvent");
              domEvent.initCustomEvent(
                name,
                false,
                true,
                event2
              );
              return dispatch(legacyHandlers[name], domEvent);
            };
          }
        } catch (e) {
        }
        return function() {
          return false;
        };
      })();
      var fireGlobalEvent = (function() {
        if (util.isNode) {
          return function() {
            return process.emit.apply(process, arguments);
          };
        } else {
          if (!util.global) {
            return function() {
              return false;
            };
          }
          return function(name) {
            var methodName = "on" + name.toLowerCase();
            var method = util.global[methodName];
            if (!method) return false;
            method.apply(util.global, [].slice.call(arguments, 1));
            return true;
          };
        }
      })();
      function generatePromiseLifecycleEventObject(name, promise) {
        return { promise };
      }
      var eventToObjectGenerator = {
        promiseCreated: generatePromiseLifecycleEventObject,
        promiseFulfilled: generatePromiseLifecycleEventObject,
        promiseRejected: generatePromiseLifecycleEventObject,
        promiseResolved: generatePromiseLifecycleEventObject,
        promiseCancelled: generatePromiseLifecycleEventObject,
        promiseChained: function(name, promise, child) {
          return { promise, child };
        },
        warning: function(name, warning) {
          return { warning };
        },
        unhandledRejection: function(name, reason, promise) {
          return { reason, promise };
        },
        rejectionHandled: generatePromiseLifecycleEventObject
      };
      var activeFireEvent = function(name) {
        var globalEventFired = false;
        try {
          globalEventFired = fireGlobalEvent.apply(null, arguments);
        } catch (e) {
          async.throwLater(e);
          globalEventFired = true;
        }
        var domEventFired = false;
        try {
          domEventFired = fireDomEvent(
            name,
            eventToObjectGenerator[name].apply(null, arguments)
          );
        } catch (e) {
          async.throwLater(e);
          domEventFired = true;
        }
        return domEventFired || globalEventFired;
      };
      Promise2.config = function(opts) {
        opts = Object(opts);
        if ("longStackTraces" in opts) {
          if (opts.longStackTraces) {
            Promise2.longStackTraces();
          } else if (!opts.longStackTraces && Promise2.hasLongStackTraces()) {
            disableLongStackTraces();
          }
        }
        if ("warnings" in opts) {
          var warningsOption = opts.warnings;
          config.warnings = !!warningsOption;
          wForgottenReturn = config.warnings;
          if (util.isObject(warningsOption)) {
            if ("wForgottenReturn" in warningsOption) {
              wForgottenReturn = !!warningsOption.wForgottenReturn;
            }
          }
        }
        if ("cancellation" in opts && opts.cancellation && !config.cancellation) {
          if (async.haveItemsQueued()) {
            throw new Error(
              "cannot enable cancellation after promises are in use"
            );
          }
          Promise2.prototype._clearCancellationData = cancellationClearCancellationData;
          Promise2.prototype._propagateFrom = cancellationPropagateFrom;
          Promise2.prototype._onCancel = cancellationOnCancel;
          Promise2.prototype._setOnCancel = cancellationSetOnCancel;
          Promise2.prototype._attachCancellationCallback = cancellationAttachCancellationCallback;
          Promise2.prototype._execute = cancellationExecute;
          propagateFromFunction = cancellationPropagateFrom;
          config.cancellation = true;
        }
        if ("monitoring" in opts) {
          if (opts.monitoring && !config.monitoring) {
            config.monitoring = true;
            Promise2.prototype._fireEvent = activeFireEvent;
          } else if (!opts.monitoring && config.monitoring) {
            config.monitoring = false;
            Promise2.prototype._fireEvent = defaultFireEvent;
          }
        }
        if ("asyncHooks" in opts && util.nodeSupportsAsyncResource) {
          var prev = config.asyncHooks;
          var cur = !!opts.asyncHooks;
          if (prev !== cur) {
            config.asyncHooks = cur;
            if (cur) {
              enableAsyncHooks();
            } else {
              disableAsyncHooks();
            }
          }
        }
        return Promise2;
      };
      function defaultFireEvent() {
        return false;
      }
      Promise2.prototype._fireEvent = defaultFireEvent;
      Promise2.prototype._execute = function(executor, resolve2, reject2) {
        try {
          executor(resolve2, reject2);
        } catch (e) {
          return e;
        }
      };
      Promise2.prototype._onCancel = function() {
      };
      Promise2.prototype._setOnCancel = function(handler3) {
        ;
      };
      Promise2.prototype._attachCancellationCallback = function(onCancel) {
        ;
      };
      Promise2.prototype._captureStackTrace = function() {
      };
      Promise2.prototype._attachExtraTrace = function() {
      };
      Promise2.prototype._dereferenceTrace = function() {
      };
      Promise2.prototype._clearCancellationData = function() {
      };
      Promise2.prototype._propagateFrom = function(parent, flags) {
        ;
        ;
      };
      function cancellationExecute(executor, resolve2, reject2) {
        var promise = this;
        try {
          executor(resolve2, reject2, function(onCancel) {
            if (typeof onCancel !== "function") {
              throw new TypeError("onCancel must be a function, got: " + util.toString(onCancel));
            }
            promise._attachCancellationCallback(onCancel);
          });
        } catch (e) {
          return e;
        }
      }
      function cancellationAttachCancellationCallback(onCancel) {
        if (!this._isCancellable()) return this;
        var previousOnCancel = this._onCancel();
        if (previousOnCancel !== void 0) {
          if (util.isArray(previousOnCancel)) {
            previousOnCancel.push(onCancel);
          } else {
            this._setOnCancel([previousOnCancel, onCancel]);
          }
        } else {
          this._setOnCancel(onCancel);
        }
      }
      function cancellationOnCancel() {
        return this._onCancelField;
      }
      function cancellationSetOnCancel(onCancel) {
        this._onCancelField = onCancel;
      }
      function cancellationClearCancellationData() {
        this._cancellationParent = void 0;
        this._onCancelField = void 0;
      }
      function cancellationPropagateFrom(parent, flags) {
        if ((flags & 1) !== 0) {
          this._cancellationParent = parent;
          var branchesRemainingToCancel = parent._branchesRemainingToCancel;
          if (branchesRemainingToCancel === void 0) {
            branchesRemainingToCancel = 0;
          }
          parent._branchesRemainingToCancel = branchesRemainingToCancel + 1;
        }
        if ((flags & 2) !== 0 && parent._isBound()) {
          this._setBoundTo(parent._boundTo);
        }
      }
      function bindingPropagateFrom(parent, flags) {
        if ((flags & 2) !== 0 && parent._isBound()) {
          this._setBoundTo(parent._boundTo);
        }
      }
      var propagateFromFunction = bindingPropagateFrom;
      function boundValueFunction() {
        var ret2 = this._boundTo;
        if (ret2 !== void 0) {
          if (ret2 instanceof Promise2) {
            if (ret2.isFulfilled()) {
              return ret2.value();
            } else {
              return void 0;
            }
          }
        }
        return ret2;
      }
      function longStackTracesCaptureStackTrace() {
        this._trace = new CapturedTrace(this._peekContext());
      }
      function longStackTracesAttachExtraTrace(error, ignoreSelf) {
        if (canAttachTrace2(error)) {
          var trace = this._trace;
          if (trace !== void 0) {
            if (ignoreSelf) trace = trace._parent;
          }
          if (trace !== void 0) {
            trace.attachExtraTrace(error);
          } else if (!error.__stackCleaned__) {
            var parsed = parseStackAndMessage(error);
            util.notEnumerableProp(
              error,
              "stack",
              parsed.message + "\n" + parsed.stack.join("\n")
            );
            util.notEnumerableProp(error, "__stackCleaned__", true);
          }
        }
      }
      function longStackTracesDereferenceTrace() {
        this._trace = void 0;
      }
      function checkForgottenReturns(returnValue, promiseCreated, name, promise, parent) {
        if (returnValue === void 0 && promiseCreated !== null && wForgottenReturn) {
          if (parent !== void 0 && parent._returnedNonUndefined()) return;
          if ((promise._bitField & 65535) === 0) return;
          if (name) name = name + " ";
          var handlerLine = "";
          var creatorLine = "";
          if (promiseCreated._trace) {
            var traceLines = promiseCreated._trace.stack.split("\n");
            var stack = cleanStack(traceLines);
            for (var i = stack.length - 1; i >= 0; --i) {
              var line = stack[i];
              if (!nodeFramePattern.test(line)) {
                var lineMatches = line.match(parseLinePattern);
                if (lineMatches) {
                  handlerLine = "at " + lineMatches[1] + ":" + lineMatches[2] + ":" + lineMatches[3] + " ";
                }
                break;
              }
            }
            if (stack.length > 0) {
              var firstUserLine = stack[0];
              for (var i = 0; i < traceLines.length; ++i) {
                if (traceLines[i] === firstUserLine) {
                  if (i > 0) {
                    creatorLine = "\n" + traceLines[i - 1];
                  }
                  break;
                }
              }
            }
          }
          var msg = "a promise was created in a " + name + "handler " + handlerLine + "but was not returned from it, see http://goo.gl/rRqMUw" + creatorLine;
          promise._warn(msg, true, promiseCreated);
        }
      }
      function deprecated(name, replacement) {
        var message = name + " is deprecated and will be removed in a future version.";
        if (replacement) message += " Use " + replacement + " instead.";
        return warn(message);
      }
      function warn(message, shouldUseOwnTrace, promise) {
        if (!config.warnings) return;
        var warning = new Warning(message);
        var ctx;
        if (shouldUseOwnTrace) {
          promise._attachExtraTrace(warning);
        } else if (config.longStackTraces && (ctx = Promise2._peekContext())) {
          ctx.attachExtraTrace(warning);
        } else {
          var parsed = parseStackAndMessage(warning);
          warning.stack = parsed.message + "\n" + parsed.stack.join("\n");
        }
        if (!activeFireEvent("warning", warning)) {
          formatAndLogError(warning, "", true);
        }
      }
      function reconstructStack(message, stacks) {
        for (var i = 0; i < stacks.length - 1; ++i) {
          stacks[i].push("From previous event:");
          stacks[i] = stacks[i].join("\n");
        }
        if (i < stacks.length) {
          stacks[i] = stacks[i].join("\n");
        }
        return message + "\n" + stacks.join("\n");
      }
      function removeDuplicateOrEmptyJumps(stacks) {
        for (var i = 0; i < stacks.length; ++i) {
          if (stacks[i].length === 0 || i + 1 < stacks.length && stacks[i][0] === stacks[i + 1][0]) {
            stacks.splice(i, 1);
            i--;
          }
        }
      }
      function removeCommonRoots(stacks) {
        var current = stacks[0];
        for (var i = 1; i < stacks.length; ++i) {
          var prev = stacks[i];
          var currentLastIndex = current.length - 1;
          var currentLastLine = current[currentLastIndex];
          var commonRootMeetPoint = -1;
          for (var j = prev.length - 1; j >= 0; --j) {
            if (prev[j] === currentLastLine) {
              commonRootMeetPoint = j;
              break;
            }
          }
          for (var j = commonRootMeetPoint; j >= 0; --j) {
            var line = prev[j];
            if (current[currentLastIndex] === line) {
              current.pop();
              currentLastIndex--;
            } else {
              break;
            }
          }
          current = prev;
        }
      }
      function cleanStack(stack) {
        var ret2 = [];
        for (var i = 0; i < stack.length; ++i) {
          var line = stack[i];
          var isTraceLine = "    (No stack trace)" === line || stackFramePattern.test(line);
          var isInternalFrame = isTraceLine && shouldIgnore(line);
          if (isTraceLine && !isInternalFrame) {
            if (indentStackFrames && line.charAt(0) !== " ") {
              line = "    " + line;
            }
            ret2.push(line);
          }
        }
        return ret2;
      }
      function stackFramesAsArray(error) {
        var stack = error.stack.replace(/\s+$/g, "").split("\n");
        for (var i = 0; i < stack.length; ++i) {
          var line = stack[i];
          if ("    (No stack trace)" === line || stackFramePattern.test(line)) {
            break;
          }
        }
        if (i > 0 && error.name != "SyntaxError") {
          stack = stack.slice(i);
        }
        return stack;
      }
      function parseStackAndMessage(error) {
        var stack = error.stack;
        var message = error.toString();
        stack = typeof stack === "string" && stack.length > 0 ? stackFramesAsArray(error) : ["    (No stack trace)"];
        return {
          message,
          stack: error.name == "SyntaxError" ? stack : cleanStack(stack)
        };
      }
      function formatAndLogError(error, title, isSoft) {
        if (typeof console !== "undefined") {
          var message;
          if (util.isObject(error)) {
            var stack = error.stack;
            message = title + formatStack(stack, error);
          } else {
            message = title + String(error);
          }
          if (typeof printWarning === "function") {
            printWarning(message, isSoft);
          } else if (typeof console.log === "function" || typeof console.log === "object") {
            console.log(message);
          }
        }
      }
      function fireRejectionEvent(name, localHandler, reason, promise) {
        var localEventFired = false;
        try {
          if (typeof localHandler === "function") {
            localEventFired = true;
            if (name === "rejectionHandled") {
              localHandler(promise);
            } else {
              localHandler(reason, promise);
            }
          }
        } catch (e) {
          async.throwLater(e);
        }
        if (name === "unhandledRejection") {
          if (!activeFireEvent(name, reason, promise) && !localEventFired) {
            formatAndLogError(reason, "Unhandled rejection ");
          }
        } else {
          activeFireEvent(name, promise);
        }
      }
      function formatNonError(obj2) {
        var str;
        if (typeof obj2 === "function") {
          str = "[function " + (obj2.name || "anonymous") + "]";
        } else {
          str = obj2 && typeof obj2.toString === "function" ? obj2.toString() : util.toString(obj2);
          var ruselessToString = /\[object [a-zA-Z0-9$_]+\]/;
          if (ruselessToString.test(str)) {
            try {
              var newStr = JSON.stringify(obj2);
              str = newStr;
            } catch (e) {
            }
          }
          if (str.length === 0) {
            str = "(empty array)";
          }
        }
        return "(<" + snip(str) + ">, no stack trace)";
      }
      function snip(str) {
        var maxChars = 41;
        if (str.length < maxChars) {
          return str;
        }
        return str.substr(0, maxChars - 3) + "...";
      }
      function longStackTracesIsSupported() {
        return typeof captureStackTrace === "function";
      }
      var shouldIgnore = function() {
        return false;
      };
      var parseLineInfoRegex = /[\/<\(]([^:\/]+):(\d+):(?:\d+)\)?\s*$/;
      function parseLineInfo(line) {
        var matches = line.match(parseLineInfoRegex);
        if (matches) {
          return {
            fileName: matches[1],
            line: parseInt(matches[2], 10)
          };
        }
      }
      function setBounds(firstLineError, lastLineError) {
        if (!longStackTracesIsSupported()) return;
        var firstStackLines = (firstLineError.stack || "").split("\n");
        var lastStackLines = (lastLineError.stack || "").split("\n");
        var firstIndex = -1;
        var lastIndex = -1;
        var firstFileName;
        var lastFileName;
        for (var i = 0; i < firstStackLines.length; ++i) {
          var result = parseLineInfo(firstStackLines[i]);
          if (result) {
            firstFileName = result.fileName;
            firstIndex = result.line;
            break;
          }
        }
        for (var i = 0; i < lastStackLines.length; ++i) {
          var result = parseLineInfo(lastStackLines[i]);
          if (result) {
            lastFileName = result.fileName;
            lastIndex = result.line;
            break;
          }
        }
        if (firstIndex < 0 || lastIndex < 0 || !firstFileName || !lastFileName || firstFileName !== lastFileName || firstIndex >= lastIndex) {
          return;
        }
        shouldIgnore = function(line) {
          if (bluebirdFramePattern.test(line)) return true;
          var info = parseLineInfo(line);
          if (info) {
            if (info.fileName === firstFileName && (firstIndex <= info.line && info.line <= lastIndex)) {
              return true;
            }
          }
          return false;
        };
      }
      function CapturedTrace(parent) {
        this._parent = parent;
        this._promisesCreated = 0;
        var length = this._length = 1 + (parent === void 0 ? 0 : parent._length);
        captureStackTrace(this, CapturedTrace);
        if (length > 32) this.uncycle();
      }
      util.inherits(CapturedTrace, Error);
      Context.CapturedTrace = CapturedTrace;
      CapturedTrace.prototype.uncycle = function() {
        var length = this._length;
        if (length < 2) return;
        var nodes = [];
        var stackToIndex = {};
        for (var i = 0, node = this; node !== void 0; ++i) {
          nodes.push(node);
          node = node._parent;
        }
        length = this._length = i;
        for (var i = length - 1; i >= 0; --i) {
          var stack = nodes[i].stack;
          if (stackToIndex[stack] === void 0) {
            stackToIndex[stack] = i;
          }
        }
        for (var i = 0; i < length; ++i) {
          var currentStack = nodes[i].stack;
          var index = stackToIndex[currentStack];
          if (index !== void 0 && index !== i) {
            if (index > 0) {
              nodes[index - 1]._parent = void 0;
              nodes[index - 1]._length = 1;
            }
            nodes[i]._parent = void 0;
            nodes[i]._length = 1;
            var cycleEdgeNode = i > 0 ? nodes[i - 1] : this;
            if (index < length - 1) {
              cycleEdgeNode._parent = nodes[index + 1];
              cycleEdgeNode._parent.uncycle();
              cycleEdgeNode._length = cycleEdgeNode._parent._length + 1;
            } else {
              cycleEdgeNode._parent = void 0;
              cycleEdgeNode._length = 1;
            }
            var currentChildLength = cycleEdgeNode._length + 1;
            for (var j = i - 2; j >= 0; --j) {
              nodes[j]._length = currentChildLength;
              currentChildLength++;
            }
            return;
          }
        }
      };
      CapturedTrace.prototype.attachExtraTrace = function(error) {
        if (error.__stackCleaned__) return;
        this.uncycle();
        var parsed = parseStackAndMessage(error);
        var message = parsed.message;
        var stacks = [parsed.stack];
        var trace = this;
        while (trace !== void 0) {
          stacks.push(cleanStack(trace.stack.split("\n")));
          trace = trace._parent;
        }
        removeCommonRoots(stacks);
        removeDuplicateOrEmptyJumps(stacks);
        util.notEnumerableProp(error, "stack", reconstructStack(message, stacks));
        util.notEnumerableProp(error, "__stackCleaned__", true);
      };
      var captureStackTrace = (function stackDetection() {
        var v8stackFramePattern = /^\s*at\s*/;
        var v8stackFormatter = function(stack, error) {
          if (typeof stack === "string") return stack;
          if (error.name !== void 0 && error.message !== void 0) {
            return error.toString();
          }
          return formatNonError(error);
        };
        if (typeof Error.stackTraceLimit === "number" && typeof Error.captureStackTrace === "function") {
          Error.stackTraceLimit += 6;
          stackFramePattern = v8stackFramePattern;
          formatStack = v8stackFormatter;
          var captureStackTrace2 = Error.captureStackTrace;
          shouldIgnore = function(line) {
            return bluebirdFramePattern.test(line);
          };
          return function(receiver2, ignoreUntil) {
            Error.stackTraceLimit += 6;
            captureStackTrace2(receiver2, ignoreUntil);
            Error.stackTraceLimit -= 6;
          };
        }
        var err = new Error();
        if (typeof err.stack === "string" && err.stack.split("\n")[0].indexOf("stackDetection@") >= 0) {
          stackFramePattern = /@/;
          formatStack = v8stackFormatter;
          indentStackFrames = true;
          return function captureStackTrace3(o) {
            o.stack = new Error().stack;
          };
        }
        var hasStackAfterThrow;
        try {
          throw new Error();
        } catch (e) {
          hasStackAfterThrow = "stack" in e;
        }
        if (!("stack" in err) && hasStackAfterThrow && typeof Error.stackTraceLimit === "number") {
          stackFramePattern = v8stackFramePattern;
          formatStack = v8stackFormatter;
          return function captureStackTrace3(o) {
            Error.stackTraceLimit += 6;
            try {
              throw new Error();
            } catch (e) {
              o.stack = e.stack;
            }
            Error.stackTraceLimit -= 6;
          };
        }
        formatStack = function(stack, error) {
          if (typeof stack === "string") return stack;
          if ((typeof error === "object" || typeof error === "function") && error.name !== void 0 && error.message !== void 0) {
            return error.toString();
          }
          return formatNonError(error);
        };
        return null;
      })([]);
      if (typeof console !== "undefined" && typeof console.warn !== "undefined") {
        printWarning = function(message) {
          console.warn(message);
        };
        if (util.isNode && process.stderr.isTTY) {
          printWarning = function(message, isSoft) {
            var color = isSoft ? "\x1B[33m" : "\x1B[31m";
            console.warn(color + message + "\x1B[0m\n");
          };
        } else if (!util.isNode && typeof new Error().stack === "string") {
          printWarning = function(message, isSoft) {
            console.warn(
              "%c" + message,
              isSoft ? "color: darkorange" : "color: red"
            );
          };
        }
      }
      var config = {
        warnings,
        longStackTraces: false,
        cancellation: false,
        monitoring: false,
        asyncHooks: false
      };
      if (longStackTraces) Promise2.longStackTraces();
      return {
        asyncHooks: function() {
          return config.asyncHooks;
        },
        longStackTraces: function() {
          return config.longStackTraces;
        },
        warnings: function() {
          return config.warnings;
        },
        cancellation: function() {
          return config.cancellation;
        },
        monitoring: function() {
          return config.monitoring;
        },
        propagateFromFunction: function() {
          return propagateFromFunction;
        },
        boundValueFunction: function() {
          return boundValueFunction;
        },
        checkForgottenReturns,
        setBounds,
        warn,
        deprecated,
        CapturedTrace,
        fireDomEvent,
        fireGlobalEvent
      };
    };
  }
});

// node_modules/bluebird/js/release/catch_filter.js
var require_catch_filter = __commonJS({
  "node_modules/bluebird/js/release/catch_filter.js"(exports2, module2) {
    "use strict";
    module2.exports = function(NEXT_FILTER) {
      var util = require_util2();
      var getKeys = require_es5().keys;
      var tryCatch2 = util.tryCatch;
      var errorObj2 = util.errorObj;
      function catchFilter(instances, cb, promise) {
        return function(e) {
          var boundTo = promise._boundValue();
          predicateLoop: for (var i = 0; i < instances.length; ++i) {
            var item = instances[i];
            if (item === Error || item != null && item.prototype instanceof Error) {
              if (e instanceof item) {
                return tryCatch2(cb).call(boundTo, e);
              }
            } else if (typeof item === "function") {
              var matchesPredicate = tryCatch2(item).call(boundTo, e);
              if (matchesPredicate === errorObj2) {
                return matchesPredicate;
              } else if (matchesPredicate) {
                return tryCatch2(cb).call(boundTo, e);
              }
            } else if (util.isObject(e)) {
              var keys = getKeys(item);
              for (var j = 0; j < keys.length; ++j) {
                var key = keys[j];
                if (item[key] != e[key]) {
                  continue predicateLoop;
                }
              }
              return tryCatch2(cb).call(boundTo, e);
            }
          }
          return NEXT_FILTER;
        };
      }
      return catchFilter;
    };
  }
});

// node_modules/bluebird/js/release/finally.js
var require_finally = __commonJS({
  "node_modules/bluebird/js/release/finally.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, tryConvertToPromise, NEXT_FILTER) {
      var util = require_util2();
      var CancellationError = Promise2.CancellationError;
      var errorObj2 = util.errorObj;
      var catchFilter = require_catch_filter()(NEXT_FILTER);
      function PassThroughHandlerContext(promise, type, handler3) {
        this.promise = promise;
        this.type = type;
        this.handler = handler3;
        this.called = false;
        this.cancelPromise = null;
      }
      PassThroughHandlerContext.prototype.isFinallyHandler = function() {
        return this.type === 0;
      };
      function FinallyHandlerCancelReaction(finallyHandler2) {
        this.finallyHandler = finallyHandler2;
      }
      FinallyHandlerCancelReaction.prototype._resultCancelled = function() {
        checkCancel(this.finallyHandler);
      };
      function checkCancel(ctx, reason) {
        if (ctx.cancelPromise != null) {
          if (arguments.length > 1) {
            ctx.cancelPromise._reject(reason);
          } else {
            ctx.cancelPromise._cancel();
          }
          ctx.cancelPromise = null;
          return true;
        }
        return false;
      }
      function succeed() {
        return finallyHandler.call(this, this.promise._target()._settledValue());
      }
      function fail(reason) {
        if (checkCancel(this, reason)) return;
        errorObj2.e = reason;
        return errorObj2;
      }
      function finallyHandler(reasonOrValue) {
        var promise = this.promise;
        var handler3 = this.handler;
        if (!this.called) {
          this.called = true;
          var ret2 = this.isFinallyHandler() ? handler3.call(promise._boundValue()) : handler3.call(promise._boundValue(), reasonOrValue);
          if (ret2 === NEXT_FILTER) {
            return ret2;
          } else if (ret2 !== void 0) {
            promise._setReturnedNonUndefined();
            var maybePromise = tryConvertToPromise(ret2, promise);
            if (maybePromise instanceof Promise2) {
              if (this.cancelPromise != null) {
                if (maybePromise._isCancelled()) {
                  var reason = new CancellationError("late cancellation observer");
                  promise._attachExtraTrace(reason);
                  errorObj2.e = reason;
                  return errorObj2;
                } else if (maybePromise.isPending()) {
                  maybePromise._attachCancellationCallback(
                    new FinallyHandlerCancelReaction(this)
                  );
                }
              }
              return maybePromise._then(
                succeed,
                fail,
                void 0,
                this,
                void 0
              );
            }
          }
        }
        if (promise.isRejected()) {
          checkCancel(this);
          errorObj2.e = reasonOrValue;
          return errorObj2;
        } else {
          checkCancel(this);
          return reasonOrValue;
        }
      }
      Promise2.prototype._passThrough = function(handler3, type, success, fail2) {
        if (typeof handler3 !== "function") return this.then();
        return this._then(
          success,
          fail2,
          void 0,
          new PassThroughHandlerContext(this, type, handler3),
          void 0
        );
      };
      Promise2.prototype.lastly = Promise2.prototype["finally"] = function(handler3) {
        return this._passThrough(
          handler3,
          0,
          finallyHandler,
          finallyHandler
        );
      };
      Promise2.prototype.tap = function(handler3) {
        return this._passThrough(handler3, 1, finallyHandler);
      };
      Promise2.prototype.tapCatch = function(handlerOrPredicate) {
        var len = arguments.length;
        if (len === 1) {
          return this._passThrough(
            handlerOrPredicate,
            1,
            void 0,
            finallyHandler
          );
        } else {
          var catchInstances = new Array(len - 1), j = 0, i;
          for (i = 0; i < len - 1; ++i) {
            var item = arguments[i];
            if (util.isObject(item)) {
              catchInstances[j++] = item;
            } else {
              return Promise2.reject(new TypeError(
                "tapCatch statement predicate: expecting an object but got " + util.classString(item)
              ));
            }
          }
          catchInstances.length = j;
          var handler3 = arguments[i];
          return this._passThrough(
            catchFilter(catchInstances, handler3, this),
            1,
            void 0,
            finallyHandler
          );
        }
      };
      return PassThroughHandlerContext;
    };
  }
});

// node_modules/bluebird/js/release/nodeback.js
var require_nodeback = __commonJS({
  "node_modules/bluebird/js/release/nodeback.js"(exports2, module2) {
    "use strict";
    var util = require_util2();
    var maybeWrapAsError2 = util.maybeWrapAsError;
    var errors = require_errors2();
    var OperationalError = errors.OperationalError;
    var es52 = require_es5();
    function isUntypedError(obj2) {
      return obj2 instanceof Error && es52.getPrototypeOf(obj2) === Error.prototype;
    }
    var rErrorKey = /^(?:name|message|stack|cause)$/;
    function wrapAsOperationalError(obj2) {
      var ret2;
      if (isUntypedError(obj2)) {
        ret2 = new OperationalError(obj2);
        ret2.name = obj2.name;
        ret2.message = obj2.message;
        ret2.stack = obj2.stack;
        var keys = es52.keys(obj2);
        for (var i = 0; i < keys.length; ++i) {
          var key = keys[i];
          if (!rErrorKey.test(key)) {
            ret2[key] = obj2[key];
          }
        }
        return ret2;
      }
      util.markAsOriginatingFromRejection(obj2);
      return obj2;
    }
    function nodebackForPromise(promise, multiArgs) {
      return function(err, value) {
        if (promise === null) return;
        if (err) {
          var wrapped = wrapAsOperationalError(maybeWrapAsError2(err));
          promise._attachExtraTrace(wrapped);
          promise._reject(wrapped);
        } else if (!multiArgs) {
          promise._fulfill(value);
        } else {
          var $_len = arguments.length;
          var args = new Array(Math.max($_len - 1, 0));
          for (var $_i = 1; $_i < $_len; ++$_i) {
            args[$_i - 1] = arguments[$_i];
          }
          ;
          promise._fulfill(args);
        }
        promise = null;
      };
    }
    module2.exports = nodebackForPromise;
  }
});

// node_modules/bluebird/js/release/method.js
var require_method = __commonJS({
  "node_modules/bluebird/js/release/method.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL, tryConvertToPromise, apiRejection, debug) {
      var util = require_util2();
      var tryCatch2 = util.tryCatch;
      Promise2.method = function(fn) {
        if (typeof fn !== "function") {
          throw new Promise2.TypeError("expecting a function but got " + util.classString(fn));
        }
        return function() {
          var ret2 = new Promise2(INTERNAL);
          ret2._captureStackTrace();
          ret2._pushContext();
          var value = tryCatch2(fn).apply(this, arguments);
          var promiseCreated = ret2._popContext();
          debug.checkForgottenReturns(
            value,
            promiseCreated,
            "Promise.method",
            ret2
          );
          ret2._resolveFromSyncValue(value);
          return ret2;
        };
      };
      Promise2.attempt = Promise2["try"] = function(fn) {
        if (typeof fn !== "function") {
          return apiRejection("expecting a function but got " + util.classString(fn));
        }
        var ret2 = new Promise2(INTERNAL);
        ret2._captureStackTrace();
        ret2._pushContext();
        var value;
        if (arguments.length > 1) {
          debug.deprecated("calling Promise.try with more than 1 argument");
          var arg = arguments[1];
          var ctx = arguments[2];
          value = util.isArray(arg) ? tryCatch2(fn).apply(ctx, arg) : tryCatch2(fn).call(ctx, arg);
        } else {
          value = tryCatch2(fn)();
        }
        var promiseCreated = ret2._popContext();
        debug.checkForgottenReturns(
          value,
          promiseCreated,
          "Promise.try",
          ret2
        );
        ret2._resolveFromSyncValue(value);
        return ret2;
      };
      Promise2.prototype._resolveFromSyncValue = function(value) {
        if (value === util.errorObj) {
          this._rejectCallback(value.e, false);
        } else {
          this._resolveCallback(value, true);
        }
      };
    };
  }
});

// node_modules/bluebird/js/release/bind.js
var require_bind = __commonJS({
  "node_modules/bluebird/js/release/bind.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL, tryConvertToPromise, debug) {
      var calledBind = false;
      var rejectThis = function(_, e) {
        this._reject(e);
      };
      var targetRejected = function(e, context) {
        context.promiseRejectionQueued = true;
        context.bindingPromise._then(rejectThis, rejectThis, null, this, e);
      };
      var bindingResolved = function(thisArg, context) {
        if ((this._bitField & 50397184) === 0) {
          this._resolveCallback(context.target);
        }
      };
      var bindingRejected = function(e, context) {
        if (!context.promiseRejectionQueued) this._reject(e);
      };
      Promise2.prototype.bind = function(thisArg) {
        if (!calledBind) {
          calledBind = true;
          Promise2.prototype._propagateFrom = debug.propagateFromFunction();
          Promise2.prototype._boundValue = debug.boundValueFunction();
        }
        var maybePromise = tryConvertToPromise(thisArg);
        var ret2 = new Promise2(INTERNAL);
        ret2._propagateFrom(this, 1);
        var target = this._target();
        ret2._setBoundTo(maybePromise);
        if (maybePromise instanceof Promise2) {
          var context = {
            promiseRejectionQueued: false,
            promise: ret2,
            target,
            bindingPromise: maybePromise
          };
          target._then(INTERNAL, targetRejected, void 0, ret2, context);
          maybePromise._then(
            bindingResolved,
            bindingRejected,
            void 0,
            ret2,
            context
          );
          ret2._setOnCancel(maybePromise);
        } else {
          ret2._resolveCallback(target);
        }
        return ret2;
      };
      Promise2.prototype._setBoundTo = function(obj2) {
        if (obj2 !== void 0) {
          this._bitField = this._bitField | 2097152;
          this._boundTo = obj2;
        } else {
          this._bitField = this._bitField & ~2097152;
        }
      };
      Promise2.prototype._isBound = function() {
        return (this._bitField & 2097152) === 2097152;
      };
      Promise2.bind = function(thisArg, value) {
        return Promise2.resolve(value).bind(thisArg);
      };
    };
  }
});

// node_modules/bluebird/js/release/cancel.js
var require_cancel = __commonJS({
  "node_modules/bluebird/js/release/cancel.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, apiRejection, debug) {
      var util = require_util2();
      var tryCatch2 = util.tryCatch;
      var errorObj2 = util.errorObj;
      var async = Promise2._async;
      Promise2.prototype["break"] = Promise2.prototype.cancel = function() {
        if (!debug.cancellation()) return this._warn("cancellation is disabled");
        var promise = this;
        var child = promise;
        while (promise._isCancellable()) {
          if (!promise._cancelBy(child)) {
            if (child._isFollowing()) {
              child._followee().cancel();
            } else {
              child._cancelBranched();
            }
            break;
          }
          var parent = promise._cancellationParent;
          if (parent == null || !parent._isCancellable()) {
            if (promise._isFollowing()) {
              promise._followee().cancel();
            } else {
              promise._cancelBranched();
            }
            break;
          } else {
            if (promise._isFollowing()) promise._followee().cancel();
            promise._setWillBeCancelled();
            child = promise;
            promise = parent;
          }
        }
      };
      Promise2.prototype._branchHasCancelled = function() {
        this._branchesRemainingToCancel--;
      };
      Promise2.prototype._enoughBranchesHaveCancelled = function() {
        return this._branchesRemainingToCancel === void 0 || this._branchesRemainingToCancel <= 0;
      };
      Promise2.prototype._cancelBy = function(canceller) {
        if (canceller === this) {
          this._branchesRemainingToCancel = 0;
          this._invokeOnCancel();
          return true;
        } else {
          this._branchHasCancelled();
          if (this._enoughBranchesHaveCancelled()) {
            this._invokeOnCancel();
            return true;
          }
        }
        return false;
      };
      Promise2.prototype._cancelBranched = function() {
        if (this._enoughBranchesHaveCancelled()) {
          this._cancel();
        }
      };
      Promise2.prototype._cancel = function() {
        if (!this._isCancellable()) return;
        this._setCancelled();
        async.invoke(this._cancelPromises, this, void 0);
      };
      Promise2.prototype._cancelPromises = function() {
        if (this._length() > 0) this._settlePromises();
      };
      Promise2.prototype._unsetOnCancel = function() {
        this._onCancelField = void 0;
      };
      Promise2.prototype._isCancellable = function() {
        return this.isPending() && !this._isCancelled();
      };
      Promise2.prototype.isCancellable = function() {
        return this.isPending() && !this.isCancelled();
      };
      Promise2.prototype._doInvokeOnCancel = function(onCancelCallback, internalOnly) {
        if (util.isArray(onCancelCallback)) {
          for (var i = 0; i < onCancelCallback.length; ++i) {
            this._doInvokeOnCancel(onCancelCallback[i], internalOnly);
          }
        } else if (onCancelCallback !== void 0) {
          if (typeof onCancelCallback === "function") {
            if (!internalOnly) {
              var e = tryCatch2(onCancelCallback).call(this._boundValue());
              if (e === errorObj2) {
                this._attachExtraTrace(e.e);
                async.throwLater(e.e);
              }
            }
          } else {
            onCancelCallback._resultCancelled(this);
          }
        }
      };
      Promise2.prototype._invokeOnCancel = function() {
        var onCancelCallback = this._onCancel();
        this._unsetOnCancel();
        async.invoke(this._doInvokeOnCancel, this, onCancelCallback);
      };
      Promise2.prototype._invokeInternalOnCancel = function() {
        if (this._isCancellable()) {
          this._doInvokeOnCancel(this._onCancel(), true);
          this._unsetOnCancel();
        }
      };
      Promise2.prototype._resultCancelled = function() {
        this.cancel();
      };
    };
  }
});

// node_modules/bluebird/js/release/direct_resolve.js
var require_direct_resolve = __commonJS({
  "node_modules/bluebird/js/release/direct_resolve.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2) {
      function returner() {
        return this.value;
      }
      function thrower2() {
        throw this.reason;
      }
      Promise2.prototype["return"] = Promise2.prototype.thenReturn = function(value) {
        if (value instanceof Promise2) value.suppressUnhandledRejections();
        return this._then(
          returner,
          void 0,
          void 0,
          { value },
          void 0
        );
      };
      Promise2.prototype["throw"] = Promise2.prototype.thenThrow = function(reason) {
        return this._then(
          thrower2,
          void 0,
          void 0,
          { reason },
          void 0
        );
      };
      Promise2.prototype.catchThrow = function(reason) {
        if (arguments.length <= 1) {
          return this._then(
            void 0,
            thrower2,
            void 0,
            { reason },
            void 0
          );
        } else {
          var _reason = arguments[1];
          var handler3 = function() {
            throw _reason;
          };
          return this.caught(reason, handler3);
        }
      };
      Promise2.prototype.catchReturn = function(value) {
        if (arguments.length <= 1) {
          if (value instanceof Promise2) value.suppressUnhandledRejections();
          return this._then(
            void 0,
            returner,
            void 0,
            { value },
            void 0
          );
        } else {
          var _value = arguments[1];
          if (_value instanceof Promise2) _value.suppressUnhandledRejections();
          var handler3 = function() {
            return _value;
          };
          return this.caught(value, handler3);
        }
      };
    };
  }
});

// node_modules/bluebird/js/release/synchronous_inspection.js
var require_synchronous_inspection = __commonJS({
  "node_modules/bluebird/js/release/synchronous_inspection.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2) {
      function PromiseInspection(promise) {
        if (promise !== void 0) {
          promise = promise._target();
          this._bitField = promise._bitField;
          this._settledValueField = promise._isFateSealed() ? promise._settledValue() : void 0;
        } else {
          this._bitField = 0;
          this._settledValueField = void 0;
        }
      }
      PromiseInspection.prototype._settledValue = function() {
        return this._settledValueField;
      };
      var value = PromiseInspection.prototype.value = function() {
        if (!this.isFulfilled()) {
          throw new TypeError("cannot get fulfillment value of a non-fulfilled promise\n\n    See http://goo.gl/MqrFmX\n");
        }
        return this._settledValue();
      };
      var reason = PromiseInspection.prototype.error = PromiseInspection.prototype.reason = function() {
        if (!this.isRejected()) {
          throw new TypeError("cannot get rejection reason of a non-rejected promise\n\n    See http://goo.gl/MqrFmX\n");
        }
        return this._settledValue();
      };
      var isFulfilled = PromiseInspection.prototype.isFulfilled = function() {
        return (this._bitField & 33554432) !== 0;
      };
      var isRejected = PromiseInspection.prototype.isRejected = function() {
        return (this._bitField & 16777216) !== 0;
      };
      var isPending = PromiseInspection.prototype.isPending = function() {
        return (this._bitField & 50397184) === 0;
      };
      var isResolved = PromiseInspection.prototype.isResolved = function() {
        return (this._bitField & 50331648) !== 0;
      };
      PromiseInspection.prototype.isCancelled = function() {
        return (this._bitField & 8454144) !== 0;
      };
      Promise2.prototype.__isCancelled = function() {
        return (this._bitField & 65536) === 65536;
      };
      Promise2.prototype._isCancelled = function() {
        return this._target().__isCancelled();
      };
      Promise2.prototype.isCancelled = function() {
        return (this._target()._bitField & 8454144) !== 0;
      };
      Promise2.prototype.isPending = function() {
        return isPending.call(this._target());
      };
      Promise2.prototype.isRejected = function() {
        return isRejected.call(this._target());
      };
      Promise2.prototype.isFulfilled = function() {
        return isFulfilled.call(this._target());
      };
      Promise2.prototype.isResolved = function() {
        return isResolved.call(this._target());
      };
      Promise2.prototype.value = function() {
        return value.call(this._target());
      };
      Promise2.prototype.reason = function() {
        var target = this._target();
        target._unsetRejectionIsUnhandled();
        return reason.call(target);
      };
      Promise2.prototype._value = function() {
        return this._settledValue();
      };
      Promise2.prototype._reason = function() {
        this._unsetRejectionIsUnhandled();
        return this._settledValue();
      };
      Promise2.PromiseInspection = PromiseInspection;
    };
  }
});

// node_modules/bluebird/js/release/join.js
var require_join = __commonJS({
  "node_modules/bluebird/js/release/join.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, tryConvertToPromise, INTERNAL, async) {
      var util = require_util2();
      var canEvaluate2 = util.canEvaluate;
      var tryCatch2 = util.tryCatch;
      var errorObj2 = util.errorObj;
      var reject2;
      if (true) {
        if (canEvaluate2) {
          var thenCallback = function(i2) {
            return new Function("value", "holder", "                             \n            'use strict';                                                    \n            holder.pIndex = value;                                           \n            holder.checkFulfillment(this);                                   \n            ".replace(/Index/g, i2));
          };
          var promiseSetter = function(i2) {
            return new Function("promise", "holder", "                           \n            'use strict';                                                    \n            holder.pIndex = promise;                                         \n            ".replace(/Index/g, i2));
          };
          var generateHolderClass = function(total) {
            var props = new Array(total);
            for (var i2 = 0; i2 < props.length; ++i2) {
              props[i2] = "this.p" + (i2 + 1);
            }
            var assignment = props.join(" = ") + " = null;";
            var cancellationCode = "var promise;\n" + props.map(function(prop) {
              return "                                                         \n                promise = " + prop + ";                                      \n                if (promise instanceof Promise) {                            \n                    promise.cancel();                                        \n                }                                                            \n            ";
            }).join("\n");
            var passedArguments = props.join(", ");
            var name = "Holder$" + total;
            var code = "return function(tryCatch, errorObj, Promise, async) {    \n            'use strict';                                                    \n            function [TheName](fn) {                                         \n                [TheProperties]                                              \n                this.fn = fn;                                                \n                this.asyncNeeded = true;                                     \n                this.now = 0;                                                \n            }                                                                \n                                                                             \n            [TheName].prototype._callFunction = function(promise) {          \n                promise._pushContext();                                      \n                var ret = tryCatch(this.fn)([ThePassedArguments]);           \n                promise._popContext();                                       \n                if (ret === errorObj) {                                      \n                    promise._rejectCallback(ret.e, false);                   \n                } else {                                                     \n                    promise._resolveCallback(ret);                           \n                }                                                            \n            };                                                               \n                                                                             \n            [TheName].prototype.checkFulfillment = function(promise) {       \n                var now = ++this.now;                                        \n                if (now === [TheTotal]) {                                    \n                    if (this.asyncNeeded) {                                  \n                        async.invoke(this._callFunction, this, promise);     \n                    } else {                                                 \n                        this._callFunction(promise);                         \n                    }                                                        \n                                                                             \n                }                                                            \n            };                                                               \n                                                                             \n            [TheName].prototype._resultCancelled = function() {              \n                [CancellationCode]                                           \n            };                                                               \n                                                                             \n            return [TheName];                                                \n        }(tryCatch, errorObj, Promise, async);                               \n        ";
            code = code.replace(/\[TheName\]/g, name).replace(/\[TheTotal\]/g, total).replace(/\[ThePassedArguments\]/g, passedArguments).replace(/\[TheProperties\]/g, assignment).replace(/\[CancellationCode\]/g, cancellationCode);
            return new Function("tryCatch", "errorObj", "Promise", "async", code)(tryCatch2, errorObj2, Promise2, async);
          };
          var holderClasses = [];
          var thenCallbacks = [];
          var promiseSetters = [];
          for (var i = 0; i < 8; ++i) {
            holderClasses.push(generateHolderClass(i + 1));
            thenCallbacks.push(thenCallback(i + 1));
            promiseSetters.push(promiseSetter(i + 1));
          }
          reject2 = function(reason) {
            this._reject(reason);
          };
        }
      }
      Promise2.join = function() {
        var last = arguments.length - 1;
        var fn;
        if (last > 0 && typeof arguments[last] === "function") {
          fn = arguments[last];
          if (true) {
            if (last <= 8 && canEvaluate2) {
              var ret2 = new Promise2(INTERNAL);
              ret2._captureStackTrace();
              var HolderClass = holderClasses[last - 1];
              var holder = new HolderClass(fn);
              var callbacks = thenCallbacks;
              for (var i2 = 0; i2 < last; ++i2) {
                var maybePromise = tryConvertToPromise(arguments[i2], ret2);
                if (maybePromise instanceof Promise2) {
                  maybePromise = maybePromise._target();
                  var bitField = maybePromise._bitField;
                  ;
                  if ((bitField & 50397184) === 0) {
                    maybePromise._then(
                      callbacks[i2],
                      reject2,
                      void 0,
                      ret2,
                      holder
                    );
                    promiseSetters[i2](maybePromise, holder);
                    holder.asyncNeeded = false;
                  } else if ((bitField & 33554432) !== 0) {
                    callbacks[i2].call(
                      ret2,
                      maybePromise._value(),
                      holder
                    );
                  } else if ((bitField & 16777216) !== 0) {
                    ret2._reject(maybePromise._reason());
                  } else {
                    ret2._cancel();
                  }
                } else {
                  callbacks[i2].call(ret2, maybePromise, holder);
                }
              }
              if (!ret2._isFateSealed()) {
                if (holder.asyncNeeded) {
                  var context = Promise2._getContext();
                  holder.fn = util.contextBind(context, holder.fn);
                }
                ret2._setAsyncGuaranteed();
                ret2._setOnCancel(holder);
              }
              return ret2;
            }
          }
        }
        var $_len = arguments.length;
        var args = new Array($_len);
        for (var $_i = 0; $_i < $_len; ++$_i) {
          args[$_i] = arguments[$_i];
        }
        ;
        if (fn) args.pop();
        var ret2 = new PromiseArray(args).promise();
        return fn !== void 0 ? ret2.spread(fn) : ret2;
      };
    };
  }
});

// node_modules/bluebird/js/release/call_get.js
var require_call_get = __commonJS({
  "node_modules/bluebird/js/release/call_get.js"(exports2, module2) {
    "use strict";
    var cr = Object.create;
    if (cr) {
      callerCache = cr(null);
      getterCache = cr(null);
      callerCache[" size"] = getterCache[" size"] = 0;
    }
    var callerCache;
    var getterCache;
    module2.exports = function(Promise2) {
      var util = require_util2();
      var canEvaluate2 = util.canEvaluate;
      var isIdentifier2 = util.isIdentifier;
      var getMethodCaller;
      var getGetter;
      if (true) {
        var makeMethodCaller = function(methodName) {
          return new Function("ensureMethod", "                                    \n        return function(obj) {                                               \n            'use strict'                                                     \n            var len = this.length;                                           \n            ensureMethod(obj, 'methodName');                                 \n            switch(len) {                                                    \n                case 1: return obj.methodName(this[0]);                      \n                case 2: return obj.methodName(this[0], this[1]);             \n                case 3: return obj.methodName(this[0], this[1], this[2]);    \n                case 0: return obj.methodName();                             \n                default:                                                     \n                    return obj.methodName.apply(obj, this);                  \n            }                                                                \n        };                                                                   \n        ".replace(/methodName/g, methodName))(ensureMethod);
        };
        var makeGetter = function(propertyName) {
          return new Function("obj", "                                             \n        'use strict';                                                        \n        return obj.propertyName;                                             \n        ".replace("propertyName", propertyName));
        };
        var getCompiled = function(name, compiler, cache) {
          var ret2 = cache[name];
          if (typeof ret2 !== "function") {
            if (!isIdentifier2(name)) {
              return null;
            }
            ret2 = compiler(name);
            cache[name] = ret2;
            cache[" size"]++;
            if (cache[" size"] > 512) {
              var keys = Object.keys(cache);
              for (var i = 0; i < 256; ++i) delete cache[keys[i]];
              cache[" size"] = keys.length - 256;
            }
          }
          return ret2;
        };
        getMethodCaller = function(name) {
          return getCompiled(name, makeMethodCaller, callerCache);
        };
        getGetter = function(name) {
          return getCompiled(name, makeGetter, getterCache);
        };
      }
      function ensureMethod(obj2, methodName) {
        var fn;
        if (obj2 != null) fn = obj2[methodName];
        if (typeof fn !== "function") {
          var message = "Object " + util.classString(obj2) + " has no method '" + util.toString(methodName) + "'";
          throw new Promise2.TypeError(message);
        }
        return fn;
      }
      function caller(obj2) {
        var methodName = this.pop();
        var fn = ensureMethod(obj2, methodName);
        return fn.apply(obj2, this);
      }
      Promise2.prototype.call = function(methodName) {
        var $_len = arguments.length;
        var args = new Array(Math.max($_len - 1, 0));
        for (var $_i = 1; $_i < $_len; ++$_i) {
          args[$_i - 1] = arguments[$_i];
        }
        ;
        if (true) {
          if (canEvaluate2) {
            var maybeCaller = getMethodCaller(methodName);
            if (maybeCaller !== null) {
              return this._then(
                maybeCaller,
                void 0,
                void 0,
                args,
                void 0
              );
            }
          }
        }
        args.push(methodName);
        return this._then(caller, void 0, void 0, args, void 0);
      };
      function namedGetter(obj2) {
        return obj2[this];
      }
      function indexedGetter(obj2) {
        var index = +this;
        if (index < 0) index = Math.max(0, index + obj2.length);
        return obj2[index];
      }
      Promise2.prototype.get = function(propertyName) {
        var isIndex = typeof propertyName === "number";
        var getter;
        if (!isIndex) {
          if (canEvaluate2) {
            var maybeGetter = getGetter(propertyName);
            getter = maybeGetter !== null ? maybeGetter : namedGetter;
          } else {
            getter = namedGetter;
          }
        } else {
          getter = indexedGetter;
        }
        return this._then(getter, void 0, void 0, propertyName, void 0);
      };
    };
  }
});

// node_modules/bluebird/js/release/generators.js
var require_generators = __commonJS({
  "node_modules/bluebird/js/release/generators.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, apiRejection, INTERNAL, tryConvertToPromise, Proxyable, debug) {
      var errors = require_errors2();
      var TypeError2 = errors.TypeError;
      var util = require_util2();
      var errorObj2 = util.errorObj;
      var tryCatch2 = util.tryCatch;
      var yieldHandlers = [];
      function promiseFromYieldHandler(value, yieldHandlers2, traceParent) {
        for (var i = 0; i < yieldHandlers2.length; ++i) {
          traceParent._pushContext();
          var result = tryCatch2(yieldHandlers2[i])(value);
          traceParent._popContext();
          if (result === errorObj2) {
            traceParent._pushContext();
            var ret2 = Promise2.reject(errorObj2.e);
            traceParent._popContext();
            return ret2;
          }
          var maybePromise = tryConvertToPromise(result, traceParent);
          if (maybePromise instanceof Promise2) return maybePromise;
        }
        return null;
      }
      function PromiseSpawn(generatorFunction, receiver2, yieldHandler, stack) {
        if (debug.cancellation()) {
          var internal = new Promise2(INTERNAL);
          var _finallyPromise = this._finallyPromise = new Promise2(INTERNAL);
          this._promise = internal.lastly(function() {
            return _finallyPromise;
          });
          internal._captureStackTrace();
          internal._setOnCancel(this);
        } else {
          var promise = this._promise = new Promise2(INTERNAL);
          promise._captureStackTrace();
        }
        this._stack = stack;
        this._generatorFunction = generatorFunction;
        this._receiver = receiver2;
        this._generator = void 0;
        this._yieldHandlers = typeof yieldHandler === "function" ? [yieldHandler].concat(yieldHandlers) : yieldHandlers;
        this._yieldedPromise = null;
        this._cancellationPhase = false;
      }
      util.inherits(PromiseSpawn, Proxyable);
      PromiseSpawn.prototype._isResolved = function() {
        return this._promise === null;
      };
      PromiseSpawn.prototype._cleanup = function() {
        this._promise = this._generator = null;
        if (debug.cancellation() && this._finallyPromise !== null) {
          this._finallyPromise._fulfill();
          this._finallyPromise = null;
        }
      };
      PromiseSpawn.prototype._promiseCancelled = function() {
        if (this._isResolved()) return;
        var implementsReturn = typeof this._generator["return"] !== "undefined";
        var result;
        if (!implementsReturn) {
          var reason = new Promise2.CancellationError(
            "generator .return() sentinel"
          );
          Promise2.coroutine.returnSentinel = reason;
          this._promise._attachExtraTrace(reason);
          this._promise._pushContext();
          result = tryCatch2(this._generator["throw"]).call(
            this._generator,
            reason
          );
          this._promise._popContext();
        } else {
          this._promise._pushContext();
          result = tryCatch2(this._generator["return"]).call(
            this._generator,
            void 0
          );
          this._promise._popContext();
        }
        this._cancellationPhase = true;
        this._yieldedPromise = null;
        this._continue(result);
      };
      PromiseSpawn.prototype._promiseFulfilled = function(value) {
        this._yieldedPromise = null;
        this._promise._pushContext();
        var result = tryCatch2(this._generator.next).call(this._generator, value);
        this._promise._popContext();
        this._continue(result);
      };
      PromiseSpawn.prototype._promiseRejected = function(reason) {
        this._yieldedPromise = null;
        this._promise._attachExtraTrace(reason);
        this._promise._pushContext();
        var result = tryCatch2(this._generator["throw"]).call(this._generator, reason);
        this._promise._popContext();
        this._continue(result);
      };
      PromiseSpawn.prototype._resultCancelled = function() {
        if (this._yieldedPromise instanceof Promise2) {
          var promise = this._yieldedPromise;
          this._yieldedPromise = null;
          promise.cancel();
        }
      };
      PromiseSpawn.prototype.promise = function() {
        return this._promise;
      };
      PromiseSpawn.prototype._run = function() {
        this._generator = this._generatorFunction.call(this._receiver);
        this._receiver = this._generatorFunction = void 0;
        this._promiseFulfilled(void 0);
      };
      PromiseSpawn.prototype._continue = function(result) {
        var promise = this._promise;
        if (result === errorObj2) {
          this._cleanup();
          if (this._cancellationPhase) {
            return promise.cancel();
          } else {
            return promise._rejectCallback(result.e, false);
          }
        }
        var value = result.value;
        if (result.done === true) {
          this._cleanup();
          if (this._cancellationPhase) {
            return promise.cancel();
          } else {
            return promise._resolveCallback(value);
          }
        } else {
          var maybePromise = tryConvertToPromise(value, this._promise);
          if (!(maybePromise instanceof Promise2)) {
            maybePromise = promiseFromYieldHandler(
              maybePromise,
              this._yieldHandlers,
              this._promise
            );
            if (maybePromise === null) {
              this._promiseRejected(
                new TypeError2(
                  "A value %s was yielded that could not be treated as a promise\n\n    See http://goo.gl/MqrFmX\n\n".replace("%s", String(value)) + "From coroutine:\n" + this._stack.split("\n").slice(1, -7).join("\n")
                )
              );
              return;
            }
          }
          maybePromise = maybePromise._target();
          var bitField = maybePromise._bitField;
          ;
          if ((bitField & 50397184) === 0) {
            this._yieldedPromise = maybePromise;
            maybePromise._proxy(this, null);
          } else if ((bitField & 33554432) !== 0) {
            Promise2._async.invoke(
              this._promiseFulfilled,
              this,
              maybePromise._value()
            );
          } else if ((bitField & 16777216) !== 0) {
            Promise2._async.invoke(
              this._promiseRejected,
              this,
              maybePromise._reason()
            );
          } else {
            this._promiseCancelled();
          }
        }
      };
      Promise2.coroutine = function(generatorFunction, options) {
        if (typeof generatorFunction !== "function") {
          throw new TypeError2("generatorFunction must be a function\n\n    See http://goo.gl/MqrFmX\n");
        }
        var yieldHandler = Object(options).yieldHandler;
        var PromiseSpawn$ = PromiseSpawn;
        var stack = new Error().stack;
        return function() {
          var generator = generatorFunction.apply(this, arguments);
          var spawn = new PromiseSpawn$(
            void 0,
            void 0,
            yieldHandler,
            stack
          );
          var ret2 = spawn.promise();
          spawn._generator = generator;
          spawn._promiseFulfilled(void 0);
          return ret2;
        };
      };
      Promise2.coroutine.addYieldHandler = function(fn) {
        if (typeof fn !== "function") {
          throw new TypeError2("expecting a function but got " + util.classString(fn));
        }
        yieldHandlers.push(fn);
      };
      Promise2.spawn = function(generatorFunction) {
        debug.deprecated("Promise.spawn()", "Promise.coroutine()");
        if (typeof generatorFunction !== "function") {
          return apiRejection("generatorFunction must be a function\n\n    See http://goo.gl/MqrFmX\n");
        }
        var spawn = new PromiseSpawn(generatorFunction, this);
        var ret2 = spawn.promise();
        spawn._run(Promise2.spawn);
        return ret2;
      };
    };
  }
});

// node_modules/bluebird/js/release/map.js
var require_map = __commonJS({
  "node_modules/bluebird/js/release/map.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug) {
      var util = require_util2();
      var tryCatch2 = util.tryCatch;
      var errorObj2 = util.errorObj;
      var async = Promise2._async;
      function MappingPromiseArray(promises, fn, limit, _filter) {
        this.constructor$(promises);
        this._promise._captureStackTrace();
        var context = Promise2._getContext();
        this._callback = util.contextBind(context, fn);
        this._preservedValues = _filter === INTERNAL ? new Array(this.length()) : null;
        this._limit = limit;
        this._inFlight = 0;
        this._queue = [];
        async.invoke(this._asyncInit, this, void 0);
        if (util.isArray(promises)) {
          for (var i = 0; i < promises.length; ++i) {
            var maybePromise = promises[i];
            if (maybePromise instanceof Promise2) {
              maybePromise.suppressUnhandledRejections();
            }
          }
        }
      }
      util.inherits(MappingPromiseArray, PromiseArray);
      MappingPromiseArray.prototype._asyncInit = function() {
        this._init$(void 0, -2);
      };
      MappingPromiseArray.prototype._init = function() {
      };
      MappingPromiseArray.prototype._promiseFulfilled = function(value, index) {
        var values = this._values;
        var length = this.length();
        var preservedValues = this._preservedValues;
        var limit = this._limit;
        if (index < 0) {
          index = index * -1 - 1;
          values[index] = value;
          if (limit >= 1) {
            this._inFlight--;
            this._drainQueue();
            if (this._isResolved()) return true;
          }
        } else {
          if (limit >= 1 && this._inFlight >= limit) {
            values[index] = value;
            this._queue.push(index);
            return false;
          }
          if (preservedValues !== null) preservedValues[index] = value;
          var promise = this._promise;
          var callback = this._callback;
          var receiver2 = promise._boundValue();
          promise._pushContext();
          var ret2 = tryCatch2(callback).call(receiver2, value, index, length);
          var promiseCreated = promise._popContext();
          debug.checkForgottenReturns(
            ret2,
            promiseCreated,
            preservedValues !== null ? "Promise.filter" : "Promise.map",
            promise
          );
          if (ret2 === errorObj2) {
            this._reject(ret2.e);
            return true;
          }
          var maybePromise = tryConvertToPromise(ret2, this._promise);
          if (maybePromise instanceof Promise2) {
            maybePromise = maybePromise._target();
            var bitField = maybePromise._bitField;
            ;
            if ((bitField & 50397184) === 0) {
              if (limit >= 1) this._inFlight++;
              values[index] = maybePromise;
              maybePromise._proxy(this, (index + 1) * -1);
              return false;
            } else if ((bitField & 33554432) !== 0) {
              ret2 = maybePromise._value();
            } else if ((bitField & 16777216) !== 0) {
              this._reject(maybePromise._reason());
              return true;
            } else {
              this._cancel();
              return true;
            }
          }
          values[index] = ret2;
        }
        var totalResolved = ++this._totalResolved;
        if (totalResolved >= length) {
          if (preservedValues !== null) {
            this._filter(values, preservedValues);
          } else {
            this._resolve(values);
          }
          return true;
        }
        return false;
      };
      MappingPromiseArray.prototype._drainQueue = function() {
        var queue = this._queue;
        var limit = this._limit;
        var values = this._values;
        while (queue.length > 0 && this._inFlight < limit) {
          if (this._isResolved()) return;
          var index = queue.pop();
          this._promiseFulfilled(values[index], index);
        }
      };
      MappingPromiseArray.prototype._filter = function(booleans, values) {
        var len = values.length;
        var ret2 = new Array(len);
        var j = 0;
        for (var i = 0; i < len; ++i) {
          if (booleans[i]) ret2[j++] = values[i];
        }
        ret2.length = j;
        this._resolve(ret2);
      };
      MappingPromiseArray.prototype.preservedValues = function() {
        return this._preservedValues;
      };
      function map(promises, fn, options, _filter) {
        if (typeof fn !== "function") {
          return apiRejection("expecting a function but got " + util.classString(fn));
        }
        var limit = 0;
        if (options !== void 0) {
          if (typeof options === "object" && options !== null) {
            if (typeof options.concurrency !== "number") {
              return Promise2.reject(
                new TypeError("'concurrency' must be a number but it is " + util.classString(options.concurrency))
              );
            }
            limit = options.concurrency;
          } else {
            return Promise2.reject(new TypeError(
              "options argument must be an object but it is " + util.classString(options)
            ));
          }
        }
        limit = typeof limit === "number" && isFinite(limit) && limit >= 1 ? limit : 0;
        return new MappingPromiseArray(promises, fn, limit, _filter).promise();
      }
      Promise2.prototype.map = function(fn, options) {
        return map(this, fn, options, null);
      };
      Promise2.map = function(promises, fn, options, _filter) {
        return map(promises, fn, options, _filter);
      };
    };
  }
});

// node_modules/bluebird/js/release/nodeify.js
var require_nodeify = __commonJS({
  "node_modules/bluebird/js/release/nodeify.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2) {
      var util = require_util2();
      var async = Promise2._async;
      var tryCatch2 = util.tryCatch;
      var errorObj2 = util.errorObj;
      function spreadAdapter(val, nodeback) {
        var promise = this;
        if (!util.isArray(val)) return successAdapter.call(promise, val, nodeback);
        var ret2 = tryCatch2(nodeback).apply(promise._boundValue(), [null].concat(val));
        if (ret2 === errorObj2) {
          async.throwLater(ret2.e);
        }
      }
      function successAdapter(val, nodeback) {
        var promise = this;
        var receiver2 = promise._boundValue();
        var ret2 = val === void 0 ? tryCatch2(nodeback).call(receiver2, null) : tryCatch2(nodeback).call(receiver2, null, val);
        if (ret2 === errorObj2) {
          async.throwLater(ret2.e);
        }
      }
      function errorAdapter(reason, nodeback) {
        var promise = this;
        if (!reason) {
          var newReason = new Error(reason + "");
          newReason.cause = reason;
          reason = newReason;
        }
        var ret2 = tryCatch2(nodeback).call(promise._boundValue(), reason);
        if (ret2 === errorObj2) {
          async.throwLater(ret2.e);
        }
      }
      Promise2.prototype.asCallback = Promise2.prototype.nodeify = function(nodeback, options) {
        if (typeof nodeback == "function") {
          var adapter = successAdapter;
          if (options !== void 0 && Object(options).spread) {
            adapter = spreadAdapter;
          }
          this._then(
            adapter,
            errorAdapter,
            void 0,
            this,
            nodeback
          );
        }
        return this;
      };
    };
  }
});

// node_modules/bluebird/js/release/promisify.js
var require_promisify = __commonJS({
  "node_modules/bluebird/js/release/promisify.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL) {
      var THIS = {};
      var util = require_util2();
      var nodebackForPromise = require_nodeback();
      var withAppended2 = util.withAppended;
      var maybeWrapAsError2 = util.maybeWrapAsError;
      var canEvaluate2 = util.canEvaluate;
      var TypeError2 = require_errors2().TypeError;
      var defaultSuffix = "Async";
      var defaultPromisified = { __isPromisified__: true };
      var noCopyProps = [
        "arity",
        "length",
        "name",
        "arguments",
        "caller",
        "callee",
        "prototype",
        "__isPromisified__"
      ];
      var noCopyPropsPattern = new RegExp("^(?:" + noCopyProps.join("|") + ")$");
      var defaultFilter = function(name) {
        return util.isIdentifier(name) && name.charAt(0) !== "_" && name !== "constructor";
      };
      function propsFilter(key) {
        return !noCopyPropsPattern.test(key);
      }
      function isPromisified(fn) {
        try {
          return fn.__isPromisified__ === true;
        } catch (e) {
          return false;
        }
      }
      function hasPromisified(obj2, key, suffix) {
        var val = util.getDataPropertyOrDefault(
          obj2,
          key + suffix,
          defaultPromisified
        );
        return val ? isPromisified(val) : false;
      }
      function checkValid(ret2, suffix, suffixRegexp) {
        for (var i = 0; i < ret2.length; i += 2) {
          var key = ret2[i];
          if (suffixRegexp.test(key)) {
            var keyWithoutAsyncSuffix = key.replace(suffixRegexp, "");
            for (var j = 0; j < ret2.length; j += 2) {
              if (ret2[j] === keyWithoutAsyncSuffix) {
                throw new TypeError2("Cannot promisify an API that has normal methods with '%s'-suffix\n\n    See http://goo.gl/MqrFmX\n".replace("%s", suffix));
              }
            }
          }
        }
      }
      function promisifiableMethods(obj2, suffix, suffixRegexp, filter) {
        var keys = util.inheritedDataKeys(obj2);
        var ret2 = [];
        for (var i = 0; i < keys.length; ++i) {
          var key = keys[i];
          var value = obj2[key];
          var passesDefaultFilter = filter === defaultFilter ? true : defaultFilter(key, value, obj2);
          if (typeof value === "function" && !isPromisified(value) && !hasPromisified(obj2, key, suffix) && filter(key, value, obj2, passesDefaultFilter)) {
            ret2.push(key, value);
          }
        }
        checkValid(ret2, suffix, suffixRegexp);
        return ret2;
      }
      var escapeIdentRegex = function(str) {
        return str.replace(/([$])/, "\\$");
      };
      var makeNodePromisifiedEval;
      if (true) {
        var switchCaseArgumentOrder = function(likelyArgumentCount) {
          var ret2 = [likelyArgumentCount];
          var min = Math.max(0, likelyArgumentCount - 1 - 3);
          for (var i = likelyArgumentCount - 1; i >= min; --i) {
            ret2.push(i);
          }
          for (var i = likelyArgumentCount + 1; i <= 3; ++i) {
            ret2.push(i);
          }
          return ret2;
        };
        var argumentSequence = function(argumentCount) {
          return util.filledRange(argumentCount, "_arg", "");
        };
        var parameterDeclaration = function(parameterCount2) {
          return util.filledRange(
            Math.max(parameterCount2, 3),
            "_arg",
            ""
          );
        };
        var parameterCount = function(fn) {
          if (typeof fn.length === "number") {
            return Math.max(Math.min(fn.length, 1023 + 1), 0);
          }
          return 0;
        };
        makeNodePromisifiedEval = function(callback, receiver2, originalName, fn, _, multiArgs) {
          var newParameterCount = Math.max(0, parameterCount(fn) - 1);
          var argumentOrder = switchCaseArgumentOrder(newParameterCount);
          var shouldProxyThis = typeof callback === "string" || receiver2 === THIS;
          function generateCallForArgumentCount(count) {
            var args = argumentSequence(count).join(", ");
            var comma = count > 0 ? ", " : "";
            var ret2;
            if (shouldProxyThis) {
              ret2 = "ret = callback.call(this, {{args}}, nodeback); break;\n";
            } else {
              ret2 = receiver2 === void 0 ? "ret = callback({{args}}, nodeback); break;\n" : "ret = callback.call(receiver, {{args}}, nodeback); break;\n";
            }
            return ret2.replace("{{args}}", args).replace(", ", comma);
          }
          function generateArgumentSwitchCase() {
            var ret2 = "";
            for (var i = 0; i < argumentOrder.length; ++i) {
              ret2 += "case " + argumentOrder[i] + ":" + generateCallForArgumentCount(argumentOrder[i]);
            }
            ret2 += "                                                             \n        default:                                                             \n            var args = new Array(len + 1);                                   \n            var i = 0;                                                       \n            for (var i = 0; i < len; ++i) {                                  \n               args[i] = arguments[i];                                       \n            }                                                                \n            args[i] = nodeback;                                              \n            [CodeForCall]                                                    \n            break;                                                           \n        ".replace("[CodeForCall]", shouldProxyThis ? "ret = callback.apply(this, args);\n" : "ret = callback.apply(receiver, args);\n");
            return ret2;
          }
          var getFunctionCode = typeof callback === "string" ? "this != null ? this['" + callback + "'] : fn" : "fn";
          var body = "'use strict';                                                \n        var ret = function (Parameters) {                                    \n            'use strict';                                                    \n            var len = arguments.length;                                      \n            var promise = new Promise(INTERNAL);                             \n            promise._captureStackTrace();                                    \n            var nodeback = nodebackForPromise(promise, " + multiArgs + ");   \n            var ret;                                                         \n            var callback = tryCatch([GetFunctionCode]);                      \n            switch(len) {                                                    \n                [CodeForSwitchCase]                                          \n            }                                                                \n            if (ret === errorObj) {                                          \n                promise._rejectCallback(maybeWrapAsError(ret.e), true, true);\n            }                                                                \n            if (!promise._isFateSealed()) promise._setAsyncGuaranteed();     \n            return promise;                                                  \n        };                                                                   \n        notEnumerableProp(ret, '__isPromisified__', true);                   \n        return ret;                                                          \n    ".replace("[CodeForSwitchCase]", generateArgumentSwitchCase()).replace("[GetFunctionCode]", getFunctionCode);
          body = body.replace("Parameters", parameterDeclaration(newParameterCount));
          return new Function(
            "Promise",
            "fn",
            "receiver",
            "withAppended",
            "maybeWrapAsError",
            "nodebackForPromise",
            "tryCatch",
            "errorObj",
            "notEnumerableProp",
            "INTERNAL",
            body
          )(
            Promise2,
            fn,
            receiver2,
            withAppended2,
            maybeWrapAsError2,
            nodebackForPromise,
            util.tryCatch,
            util.errorObj,
            util.notEnumerableProp,
            INTERNAL
          );
        };
      }
      function makeNodePromisifiedClosure(callback, receiver2, _, fn, __, multiArgs) {
        var defaultThis = /* @__PURE__ */ (function() {
          return this;
        })();
        var method = callback;
        if (typeof method === "string") {
          callback = fn;
        }
        function promisified() {
          var _receiver = receiver2;
          if (receiver2 === THIS) _receiver = this;
          var promise = new Promise2(INTERNAL);
          promise._captureStackTrace();
          var cb = typeof method === "string" && this !== defaultThis ? this[method] : callback;
          var fn2 = nodebackForPromise(promise, multiArgs);
          try {
            cb.apply(_receiver, withAppended2(arguments, fn2));
          } catch (e) {
            promise._rejectCallback(maybeWrapAsError2(e), true, true);
          }
          if (!promise._isFateSealed()) promise._setAsyncGuaranteed();
          return promise;
        }
        util.notEnumerableProp(promisified, "__isPromisified__", true);
        return promisified;
      }
      var makeNodePromisified = canEvaluate2 ? makeNodePromisifiedEval : makeNodePromisifiedClosure;
      function promisifyAll(obj2, suffix, filter, promisifier, multiArgs) {
        var suffixRegexp = new RegExp(escapeIdentRegex(suffix) + "$");
        var methods = promisifiableMethods(obj2, suffix, suffixRegexp, filter);
        for (var i = 0, len = methods.length; i < len; i += 2) {
          var key = methods[i];
          var fn = methods[i + 1];
          var promisifiedKey = key + suffix;
          if (promisifier === makeNodePromisified) {
            obj2[promisifiedKey] = makeNodePromisified(key, THIS, key, fn, suffix, multiArgs);
          } else {
            var promisified = promisifier(fn, function() {
              return makeNodePromisified(
                key,
                THIS,
                key,
                fn,
                suffix,
                multiArgs
              );
            });
            util.notEnumerableProp(promisified, "__isPromisified__", true);
            obj2[promisifiedKey] = promisified;
          }
        }
        util.toFastProperties(obj2);
        return obj2;
      }
      function promisify2(callback, receiver2, multiArgs) {
        return makeNodePromisified(
          callback,
          receiver2,
          void 0,
          callback,
          null,
          multiArgs
        );
      }
      Promise2.promisify = function(fn, options) {
        if (typeof fn !== "function") {
          throw new TypeError2("expecting a function but got " + util.classString(fn));
        }
        if (isPromisified(fn)) {
          return fn;
        }
        options = Object(options);
        var receiver2 = options.context === void 0 ? THIS : options.context;
        var multiArgs = !!options.multiArgs;
        var ret2 = promisify2(fn, receiver2, multiArgs);
        util.copyDescriptors(fn, ret2, propsFilter);
        return ret2;
      };
      Promise2.promisifyAll = function(target, options) {
        if (typeof target !== "function" && typeof target !== "object") {
          throw new TypeError2("the target of promisifyAll must be an object or a function\n\n    See http://goo.gl/MqrFmX\n");
        }
        options = Object(options);
        var multiArgs = !!options.multiArgs;
        var suffix = options.suffix;
        if (typeof suffix !== "string") suffix = defaultSuffix;
        var filter = options.filter;
        if (typeof filter !== "function") filter = defaultFilter;
        var promisifier = options.promisifier;
        if (typeof promisifier !== "function") promisifier = makeNodePromisified;
        if (!util.isIdentifier(suffix)) {
          throw new RangeError("suffix must be a valid identifier\n\n    See http://goo.gl/MqrFmX\n");
        }
        var keys = util.inheritedDataKeys(target);
        for (var i = 0; i < keys.length; ++i) {
          var value = target[keys[i]];
          if (keys[i] !== "constructor" && util.isClass(value)) {
            promisifyAll(
              value.prototype,
              suffix,
              filter,
              promisifier,
              multiArgs
            );
            promisifyAll(value, suffix, filter, promisifier, multiArgs);
          }
        }
        return promisifyAll(target, suffix, filter, promisifier, multiArgs);
      };
    };
  }
});

// node_modules/bluebird/js/release/props.js
var require_props = __commonJS({
  "node_modules/bluebird/js/release/props.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, tryConvertToPromise, apiRejection) {
      var util = require_util2();
      var isObject2 = util.isObject;
      var es52 = require_es5();
      var Es6Map;
      if (typeof Map === "function") Es6Map = Map;
      var mapToEntries = /* @__PURE__ */ (function() {
        var index = 0;
        var size = 0;
        function extractEntry(value, key) {
          this[index] = value;
          this[index + size] = key;
          index++;
        }
        return function mapToEntries2(map) {
          size = map.size;
          index = 0;
          var ret2 = new Array(map.size * 2);
          map.forEach(extractEntry, ret2);
          return ret2;
        };
      })();
      var entriesToMap = function(entries) {
        var ret2 = new Es6Map();
        var length = entries.length / 2 | 0;
        for (var i = 0; i < length; ++i) {
          var key = entries[length + i];
          var value = entries[i];
          ret2.set(key, value);
        }
        return ret2;
      };
      function PropertiesPromiseArray(obj2) {
        var isMap = false;
        var entries;
        if (Es6Map !== void 0 && obj2 instanceof Es6Map) {
          entries = mapToEntries(obj2);
          isMap = true;
        } else {
          var keys = es52.keys(obj2);
          var len = keys.length;
          entries = new Array(len * 2);
          for (var i = 0; i < len; ++i) {
            var key = keys[i];
            entries[i] = obj2[key];
            entries[i + len] = key;
          }
        }
        this.constructor$(entries);
        this._isMap = isMap;
        this._init$(void 0, isMap ? -6 : -3);
      }
      util.inherits(PropertiesPromiseArray, PromiseArray);
      PropertiesPromiseArray.prototype._init = function() {
      };
      PropertiesPromiseArray.prototype._promiseFulfilled = function(value, index) {
        this._values[index] = value;
        var totalResolved = ++this._totalResolved;
        if (totalResolved >= this._length) {
          var val;
          if (this._isMap) {
            val = entriesToMap(this._values);
          } else {
            val = {};
            var keyOffset = this.length();
            for (var i = 0, len = this.length(); i < len; ++i) {
              val[this._values[i + keyOffset]] = this._values[i];
            }
          }
          this._resolve(val);
          return true;
        }
        return false;
      };
      PropertiesPromiseArray.prototype.shouldCopyValues = function() {
        return false;
      };
      PropertiesPromiseArray.prototype.getActualLength = function(len) {
        return len >> 1;
      };
      function props(promises) {
        var ret2;
        var castValue = tryConvertToPromise(promises);
        if (!isObject2(castValue)) {
          return apiRejection("cannot await properties of a non-object\n\n    See http://goo.gl/MqrFmX\n");
        } else if (castValue instanceof Promise2) {
          ret2 = castValue._then(
            Promise2.props,
            void 0,
            void 0,
            void 0,
            void 0
          );
        } else {
          ret2 = new PropertiesPromiseArray(castValue).promise();
        }
        if (castValue instanceof Promise2) {
          ret2._propagateFrom(castValue, 2);
        }
        return ret2;
      }
      Promise2.prototype.props = function() {
        return props(this);
      };
      Promise2.props = function(promises) {
        return props(promises);
      };
    };
  }
});

// node_modules/bluebird/js/release/race.js
var require_race = __commonJS({
  "node_modules/bluebird/js/release/race.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL, tryConvertToPromise, apiRejection) {
      var util = require_util2();
      var raceLater = function(promise) {
        return promise.then(function(array) {
          return race(array, promise);
        });
      };
      function race(promises, parent) {
        var maybePromise = tryConvertToPromise(promises);
        if (maybePromise instanceof Promise2) {
          return raceLater(maybePromise);
        } else {
          promises = util.asArray(promises);
          if (promises === null)
            return apiRejection("expecting an array or an iterable object but got " + util.classString(promises));
        }
        var ret2 = new Promise2(INTERNAL);
        if (parent !== void 0) {
          ret2._propagateFrom(parent, 3);
        }
        var fulfill = ret2._fulfill;
        var reject2 = ret2._reject;
        for (var i = 0, len = promises.length; i < len; ++i) {
          var val = promises[i];
          if (val === void 0 && !(i in promises)) {
            continue;
          }
          Promise2.cast(val)._then(fulfill, reject2, void 0, ret2, null);
        }
        return ret2;
      }
      Promise2.race = function(promises) {
        return race(promises, void 0);
      };
      Promise2.prototype.race = function() {
        return race(this, void 0);
      };
    };
  }
});

// node_modules/bluebird/js/release/reduce.js
var require_reduce = __commonJS({
  "node_modules/bluebird/js/release/reduce.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug) {
      var util = require_util2();
      var tryCatch2 = util.tryCatch;
      function ReductionPromiseArray(promises, fn, initialValue, _each) {
        this.constructor$(promises);
        var context = Promise2._getContext();
        this._fn = util.contextBind(context, fn);
        if (initialValue !== void 0) {
          initialValue = Promise2.resolve(initialValue);
          initialValue._attachCancellationCallback(this);
        }
        this._initialValue = initialValue;
        this._currentCancellable = null;
        if (_each === INTERNAL) {
          this._eachValues = Array(this._length);
        } else if (_each === 0) {
          this._eachValues = null;
        } else {
          this._eachValues = void 0;
        }
        this._promise._captureStackTrace();
        this._init$(void 0, -5);
      }
      util.inherits(ReductionPromiseArray, PromiseArray);
      ReductionPromiseArray.prototype._gotAccum = function(accum) {
        if (this._eachValues !== void 0 && this._eachValues !== null && accum !== INTERNAL) {
          this._eachValues.push(accum);
        }
      };
      ReductionPromiseArray.prototype._eachComplete = function(value) {
        if (this._eachValues !== null) {
          this._eachValues.push(value);
        }
        return this._eachValues;
      };
      ReductionPromiseArray.prototype._init = function() {
      };
      ReductionPromiseArray.prototype._resolveEmptyArray = function() {
        this._resolve(this._eachValues !== void 0 ? this._eachValues : this._initialValue);
      };
      ReductionPromiseArray.prototype.shouldCopyValues = function() {
        return false;
      };
      ReductionPromiseArray.prototype._resolve = function(value) {
        this._promise._resolveCallback(value);
        this._values = null;
      };
      ReductionPromiseArray.prototype._resultCancelled = function(sender) {
        if (sender === this._initialValue) return this._cancel();
        if (this._isResolved()) return;
        this._resultCancelled$();
        if (this._currentCancellable instanceof Promise2) {
          this._currentCancellable.cancel();
        }
        if (this._initialValue instanceof Promise2) {
          this._initialValue.cancel();
        }
      };
      ReductionPromiseArray.prototype._iterate = function(values) {
        this._values = values;
        var value;
        var i;
        var length = values.length;
        if (this._initialValue !== void 0) {
          value = this._initialValue;
          i = 0;
        } else {
          value = Promise2.resolve(values[0]);
          i = 1;
        }
        this._currentCancellable = value;
        for (var j = i; j < length; ++j) {
          var maybePromise = values[j];
          if (maybePromise instanceof Promise2) {
            maybePromise.suppressUnhandledRejections();
          }
        }
        if (!value.isRejected()) {
          for (; i < length; ++i) {
            var ctx = {
              accum: null,
              value: values[i],
              index: i,
              length,
              array: this
            };
            value = value._then(gotAccum, void 0, void 0, ctx, void 0);
            if ((i & 127) === 0) {
              value._setNoAsyncGuarantee();
            }
          }
        }
        if (this._eachValues !== void 0) {
          value = value._then(this._eachComplete, void 0, void 0, this, void 0);
        }
        value._then(completed, completed, void 0, value, this);
      };
      Promise2.prototype.reduce = function(fn, initialValue) {
        return reduce(this, fn, initialValue, null);
      };
      Promise2.reduce = function(promises, fn, initialValue, _each) {
        return reduce(promises, fn, initialValue, _each);
      };
      function completed(valueOrReason, array) {
        if (this.isFulfilled()) {
          array._resolve(valueOrReason);
        } else {
          array._reject(valueOrReason);
        }
      }
      function reduce(promises, fn, initialValue, _each) {
        if (typeof fn !== "function") {
          return apiRejection("expecting a function but got " + util.classString(fn));
        }
        var array = new ReductionPromiseArray(promises, fn, initialValue, _each);
        return array.promise();
      }
      function gotAccum(accum) {
        this.accum = accum;
        this.array._gotAccum(accum);
        var value = tryConvertToPromise(this.value, this.array._promise);
        if (value instanceof Promise2) {
          this.array._currentCancellable = value;
          return value._then(gotValue, void 0, void 0, this, void 0);
        } else {
          return gotValue.call(this, value);
        }
      }
      function gotValue(value) {
        var array = this.array;
        var promise = array._promise;
        var fn = tryCatch2(array._fn);
        promise._pushContext();
        var ret2;
        if (array._eachValues !== void 0) {
          ret2 = fn.call(promise._boundValue(), value, this.index, this.length);
        } else {
          ret2 = fn.call(
            promise._boundValue(),
            this.accum,
            value,
            this.index,
            this.length
          );
        }
        if (ret2 instanceof Promise2) {
          array._currentCancellable = ret2;
        }
        var promiseCreated = promise._popContext();
        debug.checkForgottenReturns(
          ret2,
          promiseCreated,
          array._eachValues !== void 0 ? "Promise.each" : "Promise.reduce",
          promise
        );
        return ret2;
      }
    };
  }
});

// node_modules/bluebird/js/release/settle.js
var require_settle = __commonJS({
  "node_modules/bluebird/js/release/settle.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, debug) {
      var PromiseInspection = Promise2.PromiseInspection;
      var util = require_util2();
      function SettledPromiseArray(values) {
        this.constructor$(values);
      }
      util.inherits(SettledPromiseArray, PromiseArray);
      SettledPromiseArray.prototype._promiseResolved = function(index, inspection) {
        this._values[index] = inspection;
        var totalResolved = ++this._totalResolved;
        if (totalResolved >= this._length) {
          this._resolve(this._values);
          return true;
        }
        return false;
      };
      SettledPromiseArray.prototype._promiseFulfilled = function(value, index) {
        var ret2 = new PromiseInspection();
        ret2._bitField = 33554432;
        ret2._settledValueField = value;
        return this._promiseResolved(index, ret2);
      };
      SettledPromiseArray.prototype._promiseRejected = function(reason, index) {
        var ret2 = new PromiseInspection();
        ret2._bitField = 16777216;
        ret2._settledValueField = reason;
        return this._promiseResolved(index, ret2);
      };
      Promise2.settle = function(promises) {
        debug.deprecated(".settle()", ".reflect()");
        return new SettledPromiseArray(promises).promise();
      };
      Promise2.allSettled = function(promises) {
        return new SettledPromiseArray(promises).promise();
      };
      Promise2.prototype.settle = function() {
        return Promise2.settle(this);
      };
    };
  }
});

// node_modules/bluebird/js/release/some.js
var require_some = __commonJS({
  "node_modules/bluebird/js/release/some.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, PromiseArray, apiRejection) {
      var util = require_util2();
      var RangeError2 = require_errors2().RangeError;
      var AggregateError = require_errors2().AggregateError;
      var isArray = util.isArray;
      var CANCELLATION = {};
      function SomePromiseArray(values) {
        this.constructor$(values);
        this._howMany = 0;
        this._unwrap = false;
        this._initialized = false;
      }
      util.inherits(SomePromiseArray, PromiseArray);
      SomePromiseArray.prototype._init = function() {
        if (!this._initialized) {
          return;
        }
        if (this._howMany === 0) {
          this._resolve([]);
          return;
        }
        this._init$(void 0, -5);
        var isArrayResolved = isArray(this._values);
        if (!this._isResolved() && isArrayResolved && this._howMany > this._canPossiblyFulfill()) {
          this._reject(this._getRangeError(this.length()));
        }
      };
      SomePromiseArray.prototype.init = function() {
        this._initialized = true;
        this._init();
      };
      SomePromiseArray.prototype.setUnwrap = function() {
        this._unwrap = true;
      };
      SomePromiseArray.prototype.howMany = function() {
        return this._howMany;
      };
      SomePromiseArray.prototype.setHowMany = function(count) {
        this._howMany = count;
      };
      SomePromiseArray.prototype._promiseFulfilled = function(value) {
        this._addFulfilled(value);
        if (this._fulfilled() === this.howMany()) {
          this._values.length = this.howMany();
          if (this.howMany() === 1 && this._unwrap) {
            this._resolve(this._values[0]);
          } else {
            this._resolve(this._values);
          }
          return true;
        }
        return false;
      };
      SomePromiseArray.prototype._promiseRejected = function(reason) {
        this._addRejected(reason);
        return this._checkOutcome();
      };
      SomePromiseArray.prototype._promiseCancelled = function() {
        if (this._values instanceof Promise2 || this._values == null) {
          return this._cancel();
        }
        this._addRejected(CANCELLATION);
        return this._checkOutcome();
      };
      SomePromiseArray.prototype._checkOutcome = function() {
        if (this.howMany() > this._canPossiblyFulfill()) {
          var e = new AggregateError();
          for (var i = this.length(); i < this._values.length; ++i) {
            if (this._values[i] !== CANCELLATION) {
              e.push(this._values[i]);
            }
          }
          if (e.length > 0) {
            this._reject(e);
          } else {
            this._cancel();
          }
          return true;
        }
        return false;
      };
      SomePromiseArray.prototype._fulfilled = function() {
        return this._totalResolved;
      };
      SomePromiseArray.prototype._rejected = function() {
        return this._values.length - this.length();
      };
      SomePromiseArray.prototype._addRejected = function(reason) {
        this._values.push(reason);
      };
      SomePromiseArray.prototype._addFulfilled = function(value) {
        this._values[this._totalResolved++] = value;
      };
      SomePromiseArray.prototype._canPossiblyFulfill = function() {
        return this.length() - this._rejected();
      };
      SomePromiseArray.prototype._getRangeError = function(count) {
        var message = "Input array must contain at least " + this._howMany + " items but contains only " + count + " items";
        return new RangeError2(message);
      };
      SomePromiseArray.prototype._resolveEmptyArray = function() {
        this._reject(this._getRangeError(0));
      };
      function some(promises, howMany) {
        if ((howMany | 0) !== howMany || howMany < 0) {
          return apiRejection("expecting a positive integer\n\n    See http://goo.gl/MqrFmX\n");
        }
        var ret2 = new SomePromiseArray(promises);
        var promise = ret2.promise();
        ret2.setHowMany(howMany);
        ret2.init();
        return promise;
      }
      Promise2.some = function(promises, howMany) {
        return some(promises, howMany);
      };
      Promise2.prototype.some = function(howMany) {
        return some(this, howMany);
      };
      Promise2._SomePromiseArray = SomePromiseArray;
    };
  }
});

// node_modules/bluebird/js/release/timers.js
var require_timers = __commonJS({
  "node_modules/bluebird/js/release/timers.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL, debug) {
      var util = require_util2();
      var TimeoutError = Promise2.TimeoutError;
      function HandleWrapper(handle) {
        this.handle = handle;
      }
      HandleWrapper.prototype._resultCancelled = function() {
        clearTimeout(this.handle);
      };
      var afterValue = function(value) {
        return delay(+this).thenReturn(value);
      };
      var delay = Promise2.delay = function(ms, value) {
        var ret2;
        var handle;
        if (value !== void 0) {
          ret2 = Promise2.resolve(value)._then(afterValue, null, null, ms, void 0);
          if (debug.cancellation() && value instanceof Promise2) {
            ret2._setOnCancel(value);
          }
        } else {
          ret2 = new Promise2(INTERNAL);
          handle = setTimeout(function() {
            ret2._fulfill();
          }, +ms);
          if (debug.cancellation()) {
            ret2._setOnCancel(new HandleWrapper(handle));
          }
          ret2._captureStackTrace();
        }
        ret2._setAsyncGuaranteed();
        return ret2;
      };
      Promise2.prototype.delay = function(ms) {
        return delay(ms, this);
      };
      var afterTimeout = function(promise, message, parent) {
        var err;
        if (typeof message !== "string") {
          if (message instanceof Error) {
            err = message;
          } else {
            err = new TimeoutError("operation timed out");
          }
        } else {
          err = new TimeoutError(message);
        }
        util.markAsOriginatingFromRejection(err);
        promise._attachExtraTrace(err);
        promise._reject(err);
        if (parent != null) {
          parent.cancel();
        }
      };
      function successClear(value) {
        clearTimeout(this.handle);
        return value;
      }
      function failureClear(reason) {
        clearTimeout(this.handle);
        throw reason;
      }
      Promise2.prototype.timeout = function(ms, message) {
        ms = +ms;
        var ret2, parent;
        var handleWrapper = new HandleWrapper(setTimeout(function timeoutTimeout() {
          if (ret2.isPending()) {
            afterTimeout(ret2, message, parent);
          }
        }, ms));
        if (debug.cancellation()) {
          parent = this.then();
          ret2 = parent._then(
            successClear,
            failureClear,
            void 0,
            handleWrapper,
            void 0
          );
          ret2._setOnCancel(handleWrapper);
        } else {
          ret2 = this._then(
            successClear,
            failureClear,
            void 0,
            handleWrapper,
            void 0
          );
        }
        return ret2;
      };
    };
  }
});

// node_modules/bluebird/js/release/using.js
var require_using = __commonJS({
  "node_modules/bluebird/js/release/using.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, apiRejection, tryConvertToPromise, createContext, INTERNAL, debug) {
      var util = require_util2();
      var TypeError2 = require_errors2().TypeError;
      var inherits2 = require_util2().inherits;
      var errorObj2 = util.errorObj;
      var tryCatch2 = util.tryCatch;
      var NULL = {};
      function thrower2(e) {
        setTimeout(function() {
          throw e;
        }, 0);
      }
      function castPreservingDisposable(thenable) {
        var maybePromise = tryConvertToPromise(thenable);
        if (maybePromise !== thenable && typeof thenable._isDisposable === "function" && typeof thenable._getDisposer === "function" && thenable._isDisposable()) {
          maybePromise._setDisposable(thenable._getDisposer());
        }
        return maybePromise;
      }
      function dispose(resources, inspection) {
        var i = 0;
        var len = resources.length;
        var ret2 = new Promise2(INTERNAL);
        function iterator() {
          if (i >= len) return ret2._fulfill();
          var maybePromise = castPreservingDisposable(resources[i++]);
          if (maybePromise instanceof Promise2 && maybePromise._isDisposable()) {
            try {
              maybePromise = tryConvertToPromise(
                maybePromise._getDisposer().tryDispose(inspection),
                resources.promise
              );
            } catch (e) {
              return thrower2(e);
            }
            if (maybePromise instanceof Promise2) {
              return maybePromise._then(
                iterator,
                thrower2,
                null,
                null,
                null
              );
            }
          }
          iterator();
        }
        iterator();
        return ret2;
      }
      function Disposer(data, promise, context) {
        this._data = data;
        this._promise = promise;
        this._context = context;
      }
      Disposer.prototype.data = function() {
        return this._data;
      };
      Disposer.prototype.promise = function() {
        return this._promise;
      };
      Disposer.prototype.resource = function() {
        if (this.promise().isFulfilled()) {
          return this.promise().value();
        }
        return NULL;
      };
      Disposer.prototype.tryDispose = function(inspection) {
        var resource = this.resource();
        var context = this._context;
        if (context !== void 0) context._pushContext();
        var ret2 = resource !== NULL ? this.doDispose(resource, inspection) : null;
        if (context !== void 0) context._popContext();
        this._promise._unsetDisposable();
        this._data = null;
        return ret2;
      };
      Disposer.isDisposer = function(d) {
        return d != null && typeof d.resource === "function" && typeof d.tryDispose === "function";
      };
      function FunctionDisposer(fn, promise, context) {
        this.constructor$(fn, promise, context);
      }
      inherits2(FunctionDisposer, Disposer);
      FunctionDisposer.prototype.doDispose = function(resource, inspection) {
        var fn = this.data();
        return fn.call(resource, resource, inspection);
      };
      function maybeUnwrapDisposer(value) {
        if (Disposer.isDisposer(value)) {
          this.resources[this.index]._setDisposable(value);
          return value.promise();
        }
        return value;
      }
      function ResourceList(length) {
        this.length = length;
        this.promise = null;
        this[length - 1] = null;
      }
      ResourceList.prototype._resultCancelled = function() {
        var len = this.length;
        for (var i = 0; i < len; ++i) {
          var item = this[i];
          if (item instanceof Promise2) {
            item.cancel();
          }
        }
      };
      Promise2.using = function() {
        var len = arguments.length;
        if (len < 2) return apiRejection(
          "you must pass at least 2 arguments to Promise.using"
        );
        var fn = arguments[len - 1];
        if (typeof fn !== "function") {
          return apiRejection("expecting a function but got " + util.classString(fn));
        }
        var input;
        var spreadArgs = true;
        if (len === 2 && Array.isArray(arguments[0])) {
          input = arguments[0];
          len = input.length;
          spreadArgs = false;
        } else {
          input = arguments;
          len--;
        }
        var resources = new ResourceList(len);
        for (var i = 0; i < len; ++i) {
          var resource = input[i];
          if (Disposer.isDisposer(resource)) {
            var disposer = resource;
            resource = resource.promise();
            resource._setDisposable(disposer);
          } else {
            var maybePromise = tryConvertToPromise(resource);
            if (maybePromise instanceof Promise2) {
              resource = maybePromise._then(maybeUnwrapDisposer, null, null, {
                resources,
                index: i
              }, void 0);
            }
          }
          resources[i] = resource;
        }
        var reflectedResources = new Array(resources.length);
        for (var i = 0; i < reflectedResources.length; ++i) {
          reflectedResources[i] = Promise2.resolve(resources[i]).reflect();
        }
        var resultPromise = Promise2.all(reflectedResources).then(function(inspections) {
          for (var i2 = 0; i2 < inspections.length; ++i2) {
            var inspection = inspections[i2];
            if (inspection.isRejected()) {
              errorObj2.e = inspection.error();
              return errorObj2;
            } else if (!inspection.isFulfilled()) {
              resultPromise.cancel();
              return;
            }
            inspections[i2] = inspection.value();
          }
          promise._pushContext();
          fn = tryCatch2(fn);
          var ret2 = spreadArgs ? fn.apply(void 0, inspections) : fn(inspections);
          var promiseCreated = promise._popContext();
          debug.checkForgottenReturns(
            ret2,
            promiseCreated,
            "Promise.using",
            promise
          );
          return ret2;
        });
        var promise = resultPromise.lastly(function() {
          var inspection = new Promise2.PromiseInspection(resultPromise);
          return dispose(resources, inspection);
        });
        resources.promise = promise;
        promise._setOnCancel(resources);
        return promise;
      };
      Promise2.prototype._setDisposable = function(disposer) {
        this._bitField = this._bitField | 131072;
        this._disposer = disposer;
      };
      Promise2.prototype._isDisposable = function() {
        return (this._bitField & 131072) > 0;
      };
      Promise2.prototype._getDisposer = function() {
        return this._disposer;
      };
      Promise2.prototype._unsetDisposable = function() {
        this._bitField = this._bitField & ~131072;
        this._disposer = void 0;
      };
      Promise2.prototype.disposer = function(fn) {
        if (typeof fn === "function") {
          return new FunctionDisposer(fn, this, createContext());
        }
        throw new TypeError2();
      };
    };
  }
});

// node_modules/bluebird/js/release/any.js
var require_any = __commonJS({
  "node_modules/bluebird/js/release/any.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2) {
      var SomePromiseArray = Promise2._SomePromiseArray;
      function any(promises) {
        var ret2 = new SomePromiseArray(promises);
        var promise = ret2.promise();
        ret2.setHowMany(1);
        ret2.setUnwrap();
        ret2.init();
        return promise;
      }
      Promise2.any = function(promises) {
        return any(promises);
      };
      Promise2.prototype.any = function() {
        return any(this);
      };
    };
  }
});

// node_modules/bluebird/js/release/each.js
var require_each = __commonJS({
  "node_modules/bluebird/js/release/each.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL) {
      var PromiseReduce = Promise2.reduce;
      var PromiseAll = Promise2.all;
      function promiseAllThis() {
        return PromiseAll(this);
      }
      function PromiseMapSeries(promises, fn) {
        return PromiseReduce(promises, fn, INTERNAL, INTERNAL);
      }
      Promise2.prototype.each = function(fn) {
        return PromiseReduce(this, fn, INTERNAL, 0)._then(promiseAllThis, void 0, void 0, this, void 0);
      };
      Promise2.prototype.mapSeries = function(fn) {
        return PromiseReduce(this, fn, INTERNAL, INTERNAL);
      };
      Promise2.each = function(promises, fn) {
        return PromiseReduce(promises, fn, INTERNAL, 0)._then(promiseAllThis, void 0, void 0, promises, void 0);
      };
      Promise2.mapSeries = PromiseMapSeries;
    };
  }
});

// node_modules/bluebird/js/release/filter.js
var require_filter = __commonJS({
  "node_modules/bluebird/js/release/filter.js"(exports2, module2) {
    "use strict";
    module2.exports = function(Promise2, INTERNAL) {
      var PromiseMap = Promise2.map;
      Promise2.prototype.filter = function(fn, options) {
        return PromiseMap(this, fn, options, INTERNAL);
      };
      Promise2.filter = function(promises, fn, options) {
        return PromiseMap(promises, fn, options, INTERNAL);
      };
    };
  }
});

// node_modules/bluebird/js/release/promise.js
var require_promise = __commonJS({
  "node_modules/bluebird/js/release/promise.js"(exports2, module2) {
    "use strict";
    module2.exports = function() {
      var makeSelfResolutionError = function() {
        return new TypeError2("circular promise resolution chain\n\n    See http://goo.gl/MqrFmX\n");
      };
      var reflectHandler2 = function() {
        return new Promise2.PromiseInspection(this._target());
      };
      var apiRejection = function(msg) {
        return Promise2.reject(new TypeError2(msg));
      };
      function Proxyable() {
      }
      var UNDEFINED_BINDING = {};
      var util = require_util2();
      util.setReflectHandler(reflectHandler2);
      var getDomain = function() {
        var domain = process.domain;
        if (domain === void 0) {
          return null;
        }
        return domain;
      };
      var getContextDefault = function() {
        return null;
      };
      var getContextDomain = function() {
        return {
          domain: getDomain(),
          async: null
        };
      };
      var AsyncResource = util.isNode && util.nodeSupportsAsyncResource ? require("async_hooks").AsyncResource : null;
      var getContextAsyncHooks = function() {
        return {
          domain: getDomain(),
          async: new AsyncResource("Bluebird::Promise")
        };
      };
      var getContext = util.isNode ? getContextDomain : getContextDefault;
      util.notEnumerableProp(Promise2, "_getContext", getContext);
      var enableAsyncHooks = function() {
        getContext = getContextAsyncHooks;
        util.notEnumerableProp(Promise2, "_getContext", getContextAsyncHooks);
      };
      var disableAsyncHooks = function() {
        getContext = getContextDomain;
        util.notEnumerableProp(Promise2, "_getContext", getContextDomain);
      };
      var es52 = require_es5();
      var Async = require_async2();
      var async = new Async();
      es52.defineProperty(Promise2, "_async", { value: async });
      var errors = require_errors2();
      var TypeError2 = Promise2.TypeError = errors.TypeError;
      Promise2.RangeError = errors.RangeError;
      var CancellationError = Promise2.CancellationError = errors.CancellationError;
      Promise2.TimeoutError = errors.TimeoutError;
      Promise2.OperationalError = errors.OperationalError;
      Promise2.RejectionError = errors.OperationalError;
      Promise2.AggregateError = errors.AggregateError;
      var INTERNAL = function() {
      };
      var APPLY = {};
      var NEXT_FILTER = {};
      var tryConvertToPromise = require_thenables()(Promise2, INTERNAL);
      var PromiseArray = require_promise_array()(
        Promise2,
        INTERNAL,
        tryConvertToPromise,
        apiRejection,
        Proxyable
      );
      var Context = require_context()(Promise2);
      var createContext = Context.create;
      var debug = require_debuggability()(
        Promise2,
        Context,
        enableAsyncHooks,
        disableAsyncHooks
      );
      var CapturedTrace = debug.CapturedTrace;
      var PassThroughHandlerContext = require_finally()(Promise2, tryConvertToPromise, NEXT_FILTER);
      var catchFilter = require_catch_filter()(NEXT_FILTER);
      var nodebackForPromise = require_nodeback();
      var errorObj2 = util.errorObj;
      var tryCatch2 = util.tryCatch;
      function check(self2, executor) {
        if (self2 == null || self2.constructor !== Promise2) {
          throw new TypeError2("the promise constructor cannot be invoked directly\n\n    See http://goo.gl/MqrFmX\n");
        }
        if (typeof executor !== "function") {
          throw new TypeError2("expecting a function but got " + util.classString(executor));
        }
      }
      function Promise2(executor) {
        if (executor !== INTERNAL) {
          check(this, executor);
        }
        this._bitField = 0;
        this._fulfillmentHandler0 = void 0;
        this._rejectionHandler0 = void 0;
        this._promise0 = void 0;
        this._receiver0 = void 0;
        this._resolveFromExecutor(executor);
        this._promiseCreated();
        this._fireEvent("promiseCreated", this);
      }
      Promise2.prototype.toString = function() {
        return "[object Promise]";
      };
      Promise2.prototype.caught = Promise2.prototype["catch"] = function(fn) {
        var len = arguments.length;
        if (len > 1) {
          var catchInstances = new Array(len - 1), j = 0, i;
          for (i = 0; i < len - 1; ++i) {
            var item = arguments[i];
            if (util.isObject(item)) {
              catchInstances[j++] = item;
            } else {
              return apiRejection("Catch statement predicate: expecting an object but got " + util.classString(item));
            }
          }
          catchInstances.length = j;
          fn = arguments[i];
          if (typeof fn !== "function") {
            throw new TypeError2("The last argument to .catch() must be a function, got " + util.toString(fn));
          }
          return this.then(void 0, catchFilter(catchInstances, fn, this));
        }
        return this.then(void 0, fn);
      };
      Promise2.prototype.reflect = function() {
        return this._then(
          reflectHandler2,
          reflectHandler2,
          void 0,
          this,
          void 0
        );
      };
      Promise2.prototype.then = function(didFulfill, didReject) {
        if (debug.warnings() && arguments.length > 0 && typeof didFulfill !== "function" && typeof didReject !== "function") {
          var msg = ".then() only accepts functions but was passed: " + util.classString(didFulfill);
          if (arguments.length > 1) {
            msg += ", " + util.classString(didReject);
          }
          this._warn(msg);
        }
        return this._then(didFulfill, didReject, void 0, void 0, void 0);
      };
      Promise2.prototype.done = function(didFulfill, didReject) {
        var promise = this._then(didFulfill, didReject, void 0, void 0, void 0);
        promise._setIsFinal();
      };
      Promise2.prototype.spread = function(fn) {
        if (typeof fn !== "function") {
          return apiRejection("expecting a function but got " + util.classString(fn));
        }
        return this.all()._then(fn, void 0, void 0, APPLY, void 0);
      };
      Promise2.prototype.toJSON = function() {
        var ret2 = {
          isFulfilled: false,
          isRejected: false,
          fulfillmentValue: void 0,
          rejectionReason: void 0
        };
        if (this.isFulfilled()) {
          ret2.fulfillmentValue = this.value();
          ret2.isFulfilled = true;
        } else if (this.isRejected()) {
          ret2.rejectionReason = this.reason();
          ret2.isRejected = true;
        }
        return ret2;
      };
      Promise2.prototype.all = function() {
        if (arguments.length > 0) {
          this._warn(".all() was passed arguments but it does not take any");
        }
        return new PromiseArray(this).promise();
      };
      Promise2.prototype.error = function(fn) {
        return this.caught(util.originatesFromRejection, fn);
      };
      Promise2.getNewLibraryCopy = module2.exports;
      Promise2.is = function(val) {
        return val instanceof Promise2;
      };
      Promise2.fromNode = Promise2.fromCallback = function(fn) {
        var ret2 = new Promise2(INTERNAL);
        ret2._captureStackTrace();
        var multiArgs = arguments.length > 1 ? !!Object(arguments[1]).multiArgs : false;
        var result = tryCatch2(fn)(nodebackForPromise(ret2, multiArgs));
        if (result === errorObj2) {
          ret2._rejectCallback(result.e, true);
        }
        if (!ret2._isFateSealed()) ret2._setAsyncGuaranteed();
        return ret2;
      };
      Promise2.all = function(promises) {
        return new PromiseArray(promises).promise();
      };
      Promise2.cast = function(obj2) {
        var ret2 = tryConvertToPromise(obj2);
        if (!(ret2 instanceof Promise2)) {
          ret2 = new Promise2(INTERNAL);
          ret2._captureStackTrace();
          ret2._setFulfilled();
          ret2._rejectionHandler0 = obj2;
        }
        return ret2;
      };
      Promise2.resolve = Promise2.fulfilled = Promise2.cast;
      Promise2.reject = Promise2.rejected = function(reason) {
        var ret2 = new Promise2(INTERNAL);
        ret2._captureStackTrace();
        ret2._rejectCallback(reason, true);
        return ret2;
      };
      Promise2.setScheduler = function(fn) {
        if (typeof fn !== "function") {
          throw new TypeError2("expecting a function but got " + util.classString(fn));
        }
        return async.setScheduler(fn);
      };
      Promise2.prototype._then = function(didFulfill, didReject, _, receiver2, internalData) {
        var haveInternalData = internalData !== void 0;
        var promise = haveInternalData ? internalData : new Promise2(INTERNAL);
        var target = this._target();
        var bitField = target._bitField;
        if (!haveInternalData) {
          promise._propagateFrom(this, 3);
          promise._captureStackTrace();
          if (receiver2 === void 0 && (this._bitField & 2097152) !== 0) {
            if (!((bitField & 50397184) === 0)) {
              receiver2 = this._boundValue();
            } else {
              receiver2 = target === this ? void 0 : this._boundTo;
            }
          }
          this._fireEvent("promiseChained", this, promise);
        }
        var context = getContext();
        if (!((bitField & 50397184) === 0)) {
          var handler3, value, settler = target._settlePromiseCtx;
          if ((bitField & 33554432) !== 0) {
            value = target._rejectionHandler0;
            handler3 = didFulfill;
          } else if ((bitField & 16777216) !== 0) {
            value = target._fulfillmentHandler0;
            handler3 = didReject;
            target._unsetRejectionIsUnhandled();
          } else {
            settler = target._settlePromiseLateCancellationObserver;
            value = new CancellationError("late cancellation observer");
            target._attachExtraTrace(value);
            handler3 = didReject;
          }
          async.invoke(settler, target, {
            handler: util.contextBind(context, handler3),
            promise,
            receiver: receiver2,
            value
          });
        } else {
          target._addCallbacks(
            didFulfill,
            didReject,
            promise,
            receiver2,
            context
          );
        }
        return promise;
      };
      Promise2.prototype._length = function() {
        return this._bitField & 65535;
      };
      Promise2.prototype._isFateSealed = function() {
        return (this._bitField & 117506048) !== 0;
      };
      Promise2.prototype._isFollowing = function() {
        return (this._bitField & 67108864) === 67108864;
      };
      Promise2.prototype._setLength = function(len) {
        this._bitField = this._bitField & -65536 | len & 65535;
      };
      Promise2.prototype._setFulfilled = function() {
        this._bitField = this._bitField | 33554432;
        this._fireEvent("promiseFulfilled", this);
      };
      Promise2.prototype._setRejected = function() {
        this._bitField = this._bitField | 16777216;
        this._fireEvent("promiseRejected", this);
      };
      Promise2.prototype._setFollowing = function() {
        this._bitField = this._bitField | 67108864;
        this._fireEvent("promiseResolved", this);
      };
      Promise2.prototype._setIsFinal = function() {
        this._bitField = this._bitField | 4194304;
      };
      Promise2.prototype._isFinal = function() {
        return (this._bitField & 4194304) > 0;
      };
      Promise2.prototype._unsetCancelled = function() {
        this._bitField = this._bitField & ~65536;
      };
      Promise2.prototype._setCancelled = function() {
        this._bitField = this._bitField | 65536;
        this._fireEvent("promiseCancelled", this);
      };
      Promise2.prototype._setWillBeCancelled = function() {
        this._bitField = this._bitField | 8388608;
      };
      Promise2.prototype._setAsyncGuaranteed = function() {
        if (async.hasCustomScheduler()) return;
        var bitField = this._bitField;
        this._bitField = bitField | (bitField & 536870912) >> 2 ^ 134217728;
      };
      Promise2.prototype._setNoAsyncGuarantee = function() {
        this._bitField = (this._bitField | 536870912) & ~134217728;
      };
      Promise2.prototype._receiverAt = function(index) {
        var ret2 = index === 0 ? this._receiver0 : this[index * 4 - 4 + 3];
        if (ret2 === UNDEFINED_BINDING) {
          return void 0;
        } else if (ret2 === void 0 && this._isBound()) {
          return this._boundValue();
        }
        return ret2;
      };
      Promise2.prototype._promiseAt = function(index) {
        return this[index * 4 - 4 + 2];
      };
      Promise2.prototype._fulfillmentHandlerAt = function(index) {
        return this[index * 4 - 4 + 0];
      };
      Promise2.prototype._rejectionHandlerAt = function(index) {
        return this[index * 4 - 4 + 1];
      };
      Promise2.prototype._boundValue = function() {
      };
      Promise2.prototype._migrateCallback0 = function(follower) {
        var bitField = follower._bitField;
        var fulfill = follower._fulfillmentHandler0;
        var reject2 = follower._rejectionHandler0;
        var promise = follower._promise0;
        var receiver2 = follower._receiverAt(0);
        if (receiver2 === void 0) receiver2 = UNDEFINED_BINDING;
        this._addCallbacks(fulfill, reject2, promise, receiver2, null);
      };
      Promise2.prototype._migrateCallbackAt = function(follower, index) {
        var fulfill = follower._fulfillmentHandlerAt(index);
        var reject2 = follower._rejectionHandlerAt(index);
        var promise = follower._promiseAt(index);
        var receiver2 = follower._receiverAt(index);
        if (receiver2 === void 0) receiver2 = UNDEFINED_BINDING;
        this._addCallbacks(fulfill, reject2, promise, receiver2, null);
      };
      Promise2.prototype._addCallbacks = function(fulfill, reject2, promise, receiver2, context) {
        var index = this._length();
        if (index >= 65535 - 4) {
          index = 0;
          this._setLength(0);
        }
        if (index === 0) {
          this._promise0 = promise;
          this._receiver0 = receiver2;
          if (typeof fulfill === "function") {
            this._fulfillmentHandler0 = util.contextBind(context, fulfill);
          }
          if (typeof reject2 === "function") {
            this._rejectionHandler0 = util.contextBind(context, reject2);
          }
        } else {
          var base2 = index * 4 - 4;
          this[base2 + 2] = promise;
          this[base2 + 3] = receiver2;
          if (typeof fulfill === "function") {
            this[base2 + 0] = util.contextBind(context, fulfill);
          }
          if (typeof reject2 === "function") {
            this[base2 + 1] = util.contextBind(context, reject2);
          }
        }
        this._setLength(index + 1);
        return index;
      };
      Promise2.prototype._proxy = function(proxyable, arg) {
        this._addCallbacks(void 0, void 0, arg, proxyable, null);
      };
      Promise2.prototype._resolveCallback = function(value, shouldBind) {
        if ((this._bitField & 117506048) !== 0) return;
        if (value === this)
          return this._rejectCallback(makeSelfResolutionError(), false);
        var maybePromise = tryConvertToPromise(value, this);
        if (!(maybePromise instanceof Promise2)) return this._fulfill(value);
        if (shouldBind) this._propagateFrom(maybePromise, 2);
        var promise = maybePromise._target();
        if (promise === this) {
          this._reject(makeSelfResolutionError());
          return;
        }
        var bitField = promise._bitField;
        if ((bitField & 50397184) === 0) {
          var len = this._length();
          if (len > 0) promise._migrateCallback0(this);
          for (var i = 1; i < len; ++i) {
            promise._migrateCallbackAt(this, i);
          }
          this._setFollowing();
          this._setLength(0);
          this._setFollowee(maybePromise);
        } else if ((bitField & 33554432) !== 0) {
          this._fulfill(promise._value());
        } else if ((bitField & 16777216) !== 0) {
          this._reject(promise._reason());
        } else {
          var reason = new CancellationError("late cancellation observer");
          promise._attachExtraTrace(reason);
          this._reject(reason);
        }
      };
      Promise2.prototype._rejectCallback = function(reason, synchronous, ignoreNonErrorWarnings) {
        var trace = util.ensureErrorObject(reason);
        var hasStack = trace === reason;
        if (!hasStack && !ignoreNonErrorWarnings && debug.warnings()) {
          var message = "a promise was rejected with a non-error: " + util.classString(reason);
          this._warn(message, true);
        }
        this._attachExtraTrace(trace, synchronous ? hasStack : false);
        this._reject(reason);
      };
      Promise2.prototype._resolveFromExecutor = function(executor) {
        if (executor === INTERNAL) return;
        var promise = this;
        this._captureStackTrace();
        this._pushContext();
        var synchronous = true;
        var r = this._execute(executor, function(value) {
          promise._resolveCallback(value);
        }, function(reason) {
          promise._rejectCallback(reason, synchronous);
        });
        synchronous = false;
        this._popContext();
        if (r !== void 0) {
          promise._rejectCallback(r, true);
        }
      };
      Promise2.prototype._settlePromiseFromHandler = function(handler3, receiver2, value, promise) {
        var bitField = promise._bitField;
        if ((bitField & 65536) !== 0) return;
        promise._pushContext();
        var x;
        if (receiver2 === APPLY) {
          if (!value || typeof value.length !== "number") {
            x = errorObj2;
            x.e = new TypeError2("cannot .spread() a non-array: " + util.classString(value));
          } else {
            x = tryCatch2(handler3).apply(this._boundValue(), value);
          }
        } else {
          x = tryCatch2(handler3).call(receiver2, value);
        }
        var promiseCreated = promise._popContext();
        bitField = promise._bitField;
        if ((bitField & 65536) !== 0) return;
        if (x === NEXT_FILTER) {
          promise._reject(value);
        } else if (x === errorObj2) {
          promise._rejectCallback(x.e, false);
        } else {
          debug.checkForgottenReturns(x, promiseCreated, "", promise, this);
          promise._resolveCallback(x);
        }
      };
      Promise2.prototype._target = function() {
        var ret2 = this;
        while (ret2._isFollowing()) ret2 = ret2._followee();
        return ret2;
      };
      Promise2.prototype._followee = function() {
        return this._rejectionHandler0;
      };
      Promise2.prototype._setFollowee = function(promise) {
        this._rejectionHandler0 = promise;
      };
      Promise2.prototype._settlePromise = function(promise, handler3, receiver2, value) {
        var isPromise = promise instanceof Promise2;
        var bitField = this._bitField;
        var asyncGuaranteed = (bitField & 134217728) !== 0;
        if ((bitField & 65536) !== 0) {
          if (isPromise) promise._invokeInternalOnCancel();
          if (receiver2 instanceof PassThroughHandlerContext && receiver2.isFinallyHandler()) {
            receiver2.cancelPromise = promise;
            if (tryCatch2(handler3).call(receiver2, value) === errorObj2) {
              promise._reject(errorObj2.e);
            }
          } else if (handler3 === reflectHandler2) {
            promise._fulfill(reflectHandler2.call(receiver2));
          } else if (receiver2 instanceof Proxyable) {
            receiver2._promiseCancelled(promise);
          } else if (isPromise || promise instanceof PromiseArray) {
            promise._cancel();
          } else {
            receiver2.cancel();
          }
        } else if (typeof handler3 === "function") {
          if (!isPromise) {
            handler3.call(receiver2, value, promise);
          } else {
            if (asyncGuaranteed) promise._setAsyncGuaranteed();
            this._settlePromiseFromHandler(handler3, receiver2, value, promise);
          }
        } else if (receiver2 instanceof Proxyable) {
          if (!receiver2._isResolved()) {
            if ((bitField & 33554432) !== 0) {
              receiver2._promiseFulfilled(value, promise);
            } else {
              receiver2._promiseRejected(value, promise);
            }
          }
        } else if (isPromise) {
          if (asyncGuaranteed) promise._setAsyncGuaranteed();
          if ((bitField & 33554432) !== 0) {
            promise._fulfill(value);
          } else {
            promise._reject(value);
          }
        }
      };
      Promise2.prototype._settlePromiseLateCancellationObserver = function(ctx) {
        var handler3 = ctx.handler;
        var promise = ctx.promise;
        var receiver2 = ctx.receiver;
        var value = ctx.value;
        if (typeof handler3 === "function") {
          if (!(promise instanceof Promise2)) {
            handler3.call(receiver2, value, promise);
          } else {
            this._settlePromiseFromHandler(handler3, receiver2, value, promise);
          }
        } else if (promise instanceof Promise2) {
          promise._reject(value);
        }
      };
      Promise2.prototype._settlePromiseCtx = function(ctx) {
        this._settlePromise(ctx.promise, ctx.handler, ctx.receiver, ctx.value);
      };
      Promise2.prototype._settlePromise0 = function(handler3, value, bitField) {
        var promise = this._promise0;
        var receiver2 = this._receiverAt(0);
        this._promise0 = void 0;
        this._receiver0 = void 0;
        this._settlePromise(promise, handler3, receiver2, value);
      };
      Promise2.prototype._clearCallbackDataAtIndex = function(index) {
        var base2 = index * 4 - 4;
        this[base2 + 2] = this[base2 + 3] = this[base2 + 0] = this[base2 + 1] = void 0;
      };
      Promise2.prototype._fulfill = function(value) {
        var bitField = this._bitField;
        if ((bitField & 117506048) >>> 16) return;
        if (value === this) {
          var err = makeSelfResolutionError();
          this._attachExtraTrace(err);
          return this._reject(err);
        }
        this._setFulfilled();
        this._rejectionHandler0 = value;
        if ((bitField & 65535) > 0) {
          if ((bitField & 134217728) !== 0) {
            this._settlePromises();
          } else {
            async.settlePromises(this);
          }
          this._dereferenceTrace();
        }
      };
      Promise2.prototype._reject = function(reason) {
        var bitField = this._bitField;
        if ((bitField & 117506048) >>> 16) return;
        this._setRejected();
        this._fulfillmentHandler0 = reason;
        if (this._isFinal()) {
          return async.fatalError(reason, util.isNode);
        }
        if ((bitField & 65535) > 0) {
          async.settlePromises(this);
        } else {
          this._ensurePossibleRejectionHandled();
        }
      };
      Promise2.prototype._fulfillPromises = function(len, value) {
        for (var i = 1; i < len; i++) {
          var handler3 = this._fulfillmentHandlerAt(i);
          var promise = this._promiseAt(i);
          var receiver2 = this._receiverAt(i);
          this._clearCallbackDataAtIndex(i);
          this._settlePromise(promise, handler3, receiver2, value);
        }
      };
      Promise2.prototype._rejectPromises = function(len, reason) {
        for (var i = 1; i < len; i++) {
          var handler3 = this._rejectionHandlerAt(i);
          var promise = this._promiseAt(i);
          var receiver2 = this._receiverAt(i);
          this._clearCallbackDataAtIndex(i);
          this._settlePromise(promise, handler3, receiver2, reason);
        }
      };
      Promise2.prototype._settlePromises = function() {
        var bitField = this._bitField;
        var len = bitField & 65535;
        if (len > 0) {
          if ((bitField & 16842752) !== 0) {
            var reason = this._fulfillmentHandler0;
            this._settlePromise0(this._rejectionHandler0, reason, bitField);
            this._rejectPromises(len, reason);
          } else {
            var value = this._rejectionHandler0;
            this._settlePromise0(this._fulfillmentHandler0, value, bitField);
            this._fulfillPromises(len, value);
          }
          this._setLength(0);
        }
        this._clearCancellationData();
      };
      Promise2.prototype._settledValue = function() {
        var bitField = this._bitField;
        if ((bitField & 33554432) !== 0) {
          return this._rejectionHandler0;
        } else if ((bitField & 16777216) !== 0) {
          return this._fulfillmentHandler0;
        }
      };
      if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
        es52.defineProperty(Promise2.prototype, Symbol.toStringTag, {
          get: function() {
            return "Object";
          }
        });
      }
      function deferResolve(v) {
        this.promise._resolveCallback(v);
      }
      function deferReject(v) {
        this.promise._rejectCallback(v, false);
      }
      Promise2.defer = Promise2.pending = function() {
        debug.deprecated("Promise.defer", "new Promise");
        var promise = new Promise2(INTERNAL);
        return {
          promise,
          resolve: deferResolve,
          reject: deferReject
        };
      };
      util.notEnumerableProp(
        Promise2,
        "_makeSelfResolutionError",
        makeSelfResolutionError
      );
      require_method()(
        Promise2,
        INTERNAL,
        tryConvertToPromise,
        apiRejection,
        debug
      );
      require_bind()(Promise2, INTERNAL, tryConvertToPromise, debug);
      require_cancel()(Promise2, PromiseArray, apiRejection, debug);
      require_direct_resolve()(Promise2);
      require_synchronous_inspection()(Promise2);
      require_join()(
        Promise2,
        PromiseArray,
        tryConvertToPromise,
        INTERNAL,
        async
      );
      Promise2.Promise = Promise2;
      Promise2.version = "3.7.2";
      require_call_get()(Promise2);
      require_generators()(Promise2, apiRejection, INTERNAL, tryConvertToPromise, Proxyable, debug);
      require_map()(Promise2, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug);
      require_nodeify()(Promise2);
      require_promisify()(Promise2, INTERNAL);
      require_props()(Promise2, PromiseArray, tryConvertToPromise, apiRejection);
      require_race()(Promise2, INTERNAL, tryConvertToPromise, apiRejection);
      require_reduce()(Promise2, PromiseArray, apiRejection, tryConvertToPromise, INTERNAL, debug);
      require_settle()(Promise2, PromiseArray, debug);
      require_some()(Promise2, PromiseArray, apiRejection);
      require_timers()(Promise2, INTERNAL, debug);
      require_using()(Promise2, apiRejection, tryConvertToPromise, createContext, INTERNAL, debug);
      require_any()(Promise2);
      require_each()(Promise2, INTERNAL);
      require_filter()(Promise2, INTERNAL);
      util.toFastProperties(Promise2);
      util.toFastProperties(Promise2.prototype);
      function fillTypes(value) {
        var p = new Promise2(INTERNAL);
        p._fulfillmentHandler0 = value;
        p._rejectionHandler0 = value;
        p._promise0 = value;
        p._receiver0 = value;
      }
      fillTypes({ a: 1 });
      fillTypes({ b: 2 });
      fillTypes({ c: 3 });
      fillTypes(1);
      fillTypes(function() {
      });
      fillTypes(void 0);
      fillTypes(false);
      fillTypes(new Promise2(INTERNAL));
      debug.setBounds(Async.firstLineError, util.lastLineError);
      return Promise2;
    };
  }
});

// node_modules/bluebird/js/release/bluebird.js
var require_bluebird = __commonJS({
  "node_modules/bluebird/js/release/bluebird.js"(exports2, module2) {
    "use strict";
    var old;
    if (typeof Promise !== "undefined") old = Promise;
    function noConflict() {
      try {
        if (Promise === bluebird) Promise = old;
      } catch (e) {
      }
      return bluebird;
    }
    var bluebird = require_promise()();
    bluebird.noConflict = noConflict;
    module2.exports = bluebird;
  }
});

// node_modules/bluebird-co/build/yield_handler.js
var require_yield_handler = __commonJS({
  "node_modules/bluebird-co/build/yield_handler.js"(exports2) {
    "use strict";
    exports2.__esModule = true;
    exports2.isPromise = exports2.co = exports2.wrap = void 0;
    exports2.coroutine = coroutine;
    exports2.execute = execute;
    exports2.isThenable = isThenable;
    exports2.isGenerator = isGenerator;
    exports2.isGeneratorFunction = isGeneratorFunction;
    exports2.toPromise = toPromise;
    exports2.addYieldHandler = addYieldHandler;
    var _bluebird = require_bluebird();
    var _bluebird2 = _interopRequireDefault(_bluebird);
    function _interopRequireDefault(obj2) {
      return obj2 && obj2.__esModule ? obj2 : { default: obj2 };
    }
    coroutine.yieldHandlers = [];
    coroutine.addYieldHandler = addYieldHandler;
    function coroutine(fn) {
      return _bluebird2.default.coroutine(fn);
    }
    function execute(fn) {
      for (var _len = arguments.length, args = Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
        args[_key - 1] = arguments[_key];
      }
      if (isGenerator(fn)) {
        return resolveGenerator(fn);
      } else if (isGeneratorFunction(fn)) {
        return coroutine(fn).apply(this, args);
      } else {
        var value = fn.apply(this, args);
        if (isGenerator(value)) {
          return resolveGenerator(value);
        } else {
          throw new Error("Can't make a coroutine from: " + value);
        }
      }
    }
    var wrap = exports2.wrap = coroutine;
    var co = exports2.co = execute;
    co.wrap = wrap;
    function isThenable(obj2) {
      return obj2 && typeof obj2.then === "function";
    }
    var isPromise = exports2.isPromise = isThenable;
    function isGenerator(obj2) {
      return "function" === typeof obj2.next && "function" === typeof obj2.throw;
    }
    function isGeneratorFunction(obj2) {
      var constructor = obj2.constructor;
      if (!constructor) {
        return false;
      } else if ("GeneratorFunction" === constructor.name || "GeneratorFunction" === constructor.displayName) {
        return true;
      } else {
        var prototype = constructor.prototype;
        return "function" === typeof prototype.next && "function" === typeof prototype.throw;
      }
    }
    function objectToPromise(obj2, constructor) {
      var keys = Object.keys(obj2);
      var length = keys.length | 0;
      var result = new constructor();
      var values = new Array(length);
      var i = -1;
      while (++i < length) {
        var key = keys[i];
        result[key] = void 0;
        values[i] = toPromise.call(this, obj2[key]);
      }
      return _bluebird2.default.all(values).then(function(res) {
        var i2 = res.length | 0;
        while (--i2 >= 0) {
          result[keys[i2]] = res[i2];
        }
        return result;
      });
    }
    function resolveGenerator(gen) {
      return new _bluebird2.default(function(resolve2, reject2) {
        function next(ret2) {
          if (ret2.done) {
            resolve2(ret2.value);
          } else {
            var value = ret2.value;
            if (isThenable(value)) {
              value.then(onFulfilled, onRejected);
              return null;
            } else {
              value = toPromise.call(this, value);
              if (isThenable(value)) {
                value.then(onFulfilled, onRejected);
                return null;
              } else {
                onRejected(
                  new TypeError('You may only yield a function, promise, generator, array, or object, but the following object was passed: "' + ret2.value + '"')
                );
              }
            }
          }
        }
        function onFulfilled(res) {
          try {
            next(gen.next(res));
          } catch (e) {
            reject2(e);
          }
          return null;
        }
        function onRejected(err) {
          try {
            next(gen.throw(err));
          } catch (e) {
            reject2(e);
          }
          return null;
        }
        onFulfilled();
      });
    }
    function arrayFromIterable(iter) {
      var results = [];
      var ret2 = iter.next();
      while (!ret2.done) {
        results.push(ret2.value);
        ret2 = iter.next();
      }
      return results;
    }
    var arrayFrom = typeof Array.from === "function" ? Array.from : arrayFromIterable;
    function arrayToPromise(value) {
      var length = value.length | 0;
      var results = new Array(length);
      while (--length >= 0) {
        results[length] = toPromise.call(this, value[length]);
      }
      return _bluebird2.default.all(results);
    }
    function processThunkArgs(args) {
      var length = args.length | 0;
      if (length >= 3) {
        var res = new Array(--length);
        for (var i = 0; i < length; ) {
          res[i] = args[++i];
        }
        return res;
      }
      return args[1];
    }
    function thunkToPromise(value) {
      var _this = this;
      return new _bluebird2.default(function(resolve2, reject2) {
        try {
          value.call(_this, function(err) {
            if (err) {
              reject2(err);
            } else {
              resolve2(processThunkArgs(arguments));
            }
          });
        } catch (err) {
          reject2(err);
        }
      });
    }
    function toPromise(value) {
      if (typeof value === "object" && !!value) {
        if (typeof value.then === "function") {
          return value;
        } else if (Array.isArray(value)) {
          return arrayToPromise.call(this, value);
        } else if ("function" === typeof value.next) {
          if ("function" === typeof value.throw) {
            return resolveGenerator.call(this, value);
          } else {
            return arrayToPromise.call(this, arrayFrom(value));
          }
        } else {
          var _value$constructor = value.constructor, _constructor = _value$constructor === void 0 ? Object : _value$constructor;
          if (_constructor === Object || Object.isPrototypeOf(_constructor)) {
            return objectToPromise.call(this, value, _constructor);
          }
        }
      } else if (typeof value === "function") {
        if (isGeneratorFunction(value)) {
          return _bluebird2.default.coroutine(value).call(this);
        } else {
          return thunkToPromise.call(this, value);
        }
      }
      for (var _iterator = coroutine.yieldHandlers, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : _iterator[Symbol.iterator](); ; ) {
        var _ref;
        if (_isArray) {
          if (_i >= _iterator.length) {
            break;
          }
          _ref = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) {
            break;
          }
          _ref = _i.value;
        }
        var handler3 = _ref;
        var res = handler3.call(this, value);
        if (isThenable(res)) {
          return res;
        }
      }
      return value;
    }
    function addYieldHandler(handler3) {
      if (typeof handler3 !== "function") {
        throw new TypeError("yield handler is not a function");
      } else {
        coroutine.yieldHandlers.push(handler3);
      }
    }
  }
});

// node_modules/bluebird-co/index.js
var require_bluebird_co = __commonJS({
  "node_modules/bluebird-co/index.js"(exports2, module2) {
    var Promise2 = require_bluebird();
    var bluebird_co = require_yield_handler();
    Promise2.coroutine.addYieldHandler(bluebird_co.toPromise);
    module2.exports = bluebird_co;
  }
});

// node_modules/mp3-duration/index.js
var require_mp3_duration = __commonJS({
  "node_modules/mp3-duration/index.js"(exports2, module2) {
    "use strict";
    var fs15 = require("fs");
    var Promise2 = require_bluebird();
    var co = require_bluebird_co().co;
    var open = Promise2.promisify(fs15.open);
    var read = Promise2.promisify(fs15.read).bind(fs15);
    var fstat = Promise2.promisify(fs15.fstat).bind(fs15);
    var close = Promise2.promisify(fs15.close).bind(fs15);
    function skipId3(buffer) {
      var id3v2Flags, z0, z1, z2, z3, tagSize, footerSize;
      if (buffer[0] === 73 && buffer[1] === 68 && buffer[2] === 51) {
        id3v2Flags = buffer[5];
        footerSize = id3v2Flags & 16 ? 10 : 0;
        z0 = buffer[6];
        z1 = buffer[7];
        z2 = buffer[8];
        z3 = buffer[9];
        if ((z0 & 128) === 0 && (z1 & 128) === 0 && (z2 & 128) === 0 && (z3 & 128) === 0) {
          tagSize = (z0 & 127) * 2097152 + (z1 & 127) * 16384 + (z2 & 127) * 128 + (z3 & 127);
          return 10 + tagSize + footerSize;
        }
      }
      return 0;
    }
    var versions = ["2.5", "x", "2", "1"];
    var layers = ["x", "3", "2", "1"];
    var bitRates = {
      "V1Lx": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      "V1L1": [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
      "V1L2": [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
      "V1L3": [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
      "V2Lx": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      "V2L1": [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
      "V2L2": [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
      "V2L3": [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
      "VxLx": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      "VxL1": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      "VxL2": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      "VxL3": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    };
    var sampleRates = {
      "x": [0, 0, 0],
      "1": [44100, 48e3, 32e3],
      "2": [22050, 24e3, 16e3],
      "2.5": [11025, 12e3, 8e3]
    };
    var samples = {
      x: {
        x: 0,
        1: 0,
        2: 0,
        3: 0
      },
      1: {
        //MPEGv1,     Layers 1,2,3
        x: 0,
        1: 384,
        2: 1152,
        3: 1152
      },
      2: {
        //MPEGv2/2.5, Layers 1,2,3
        x: 0,
        1: 384,
        2: 1152,
        3: 576
      }
    };
    function frameSize(samples2, layer, bitRate, sampleRate, paddingBit) {
      if (layer === 1) {
        return samples2 * bitRate * 125 / sampleRate + paddingBit * 4 | 0;
      } else {
        return samples2 * bitRate * 125 / sampleRate + paddingBit | 0;
      }
    }
    function parseFrameHeader(header3) {
      var b1, b2, versionBits, version, simpleVersion, layerBits, layer, bitRateKey, bitRateIndex, bitRate, sampleRateIdx, sampleRate, paddingBit, sample;
      b1 = header3[1];
      b2 = header3[2];
      versionBits = (b1 & 24) >> 3;
      version = versions[versionBits];
      simpleVersion = version === "2.5" ? 2 : version;
      layerBits = (b1 & 6) >> 1;
      layer = layers[layerBits];
      bitRateKey = "V" + simpleVersion + "L" + layer;
      bitRateIndex = (b2 & 240) >> 4;
      bitRate = bitRates[bitRateKey][bitRateIndex] || 0;
      sampleRateIdx = (b2 & 12) >> 2;
      sampleRate = sampleRates[version][sampleRateIdx] || 0;
      sample = samples[simpleVersion][layer];
      paddingBit = (b2 & 2) >> 1;
      return {
        bitRate,
        sampleRate,
        frameSize: frameSize(sample, layer, bitRate, sampleRate, paddingBit),
        samples: sample
      };
    }
    function estimateDuration(bitRate, offset, fileSize) {
      var kbps = bitRate * 1e3 / 8, dataSize = fileSize - offset;
      return round(dataSize / kbps);
    }
    function round(duration) {
      return Math.round(duration * 1e3) / 1e3;
    }
    function mp3Duration3(filename, cbrEstimate, callback) {
      if (typeof cbrEstimate === "function") {
        callback = cbrEstimate;
        cbrEstimate = false;
      }
      return co(function* () {
        var duration = 0, fd, buffer, bytesRead, offset, stat, info, srcBuffer, isBuffer = false;
        if (typeof filename === "string") {
          fd = yield open(filename, "r");
        } else if (filename instanceof Buffer) {
          srcBuffer = filename;
          isBuffer = true;
        }
        try {
          if (!isBuffer) {
            stat = yield fstat(fd);
          }
          buffer = new Buffer(100);
          if (!isBuffer) {
            bytesRead = yield read(fd, buffer, 0, 100, 0);
          } else {
            bytesRead = srcBuffer.copy(buffer, 0, 0, 100);
          }
          if (bytesRead < 100) return 0;
          offset = skipId3(buffer);
          while (offset < (isBuffer ? srcBuffer.length : stat.size)) {
            if (!isBuffer) {
              bytesRead = yield read(fd, buffer, 0, 10, offset);
            } else {
              bytesRead = srcBuffer.copy(buffer, 0, offset, offset + 10);
            }
            if (bytesRead < 10) return round(duration);
            if (buffer[0] === 255 && (buffer[1] & 224) === 224) {
              info = parseFrameHeader(buffer);
              if (info.frameSize && info.samples) {
                offset += info.frameSize;
                duration += info.samples / info.sampleRate;
              } else {
                offset++;
              }
            } else if (buffer[0] === 84 && buffer[1] === 65 && buffer[2] === 71) {
              offset += 128;
            } else {
              offset++;
            }
            if (cbrEstimate && info) {
              return round(estimateDuration(info.bitRate, offset, stat.size));
            }
          }
          return round(duration);
        } finally {
          if (!isBuffer) {
            yield close(fd);
          }
        }
      }).asCallback(callback);
    }
    module2.exports = mp3Duration3;
  }
});

// node_modules/uuid/lib/rng.js
var require_rng = __commonJS({
  "node_modules/uuid/lib/rng.js"(exports2, module2) {
    var crypto2 = require("crypto");
    module2.exports = function nodeRNG() {
      return crypto2.randomBytes(16);
    };
  }
});

// node_modules/uuid/lib/bytesToUuid.js
var require_bytesToUuid = __commonJS({
  "node_modules/uuid/lib/bytesToUuid.js"(exports2, module2) {
    var byteToHex = [];
    for (i = 0; i < 256; ++i) {
      byteToHex[i] = (i + 256).toString(16).substr(1);
    }
    var i;
    function bytesToUuid(buf, offset) {
      var i2 = offset || 0;
      var bth = byteToHex;
      return [
        bth[buf[i2++]],
        bth[buf[i2++]],
        bth[buf[i2++]],
        bth[buf[i2++]],
        "-",
        bth[buf[i2++]],
        bth[buf[i2++]],
        "-",
        bth[buf[i2++]],
        bth[buf[i2++]],
        "-",
        bth[buf[i2++]],
        bth[buf[i2++]],
        "-",
        bth[buf[i2++]],
        bth[buf[i2++]],
        bth[buf[i2++]],
        bth[buf[i2++]],
        bth[buf[i2++]],
        bth[buf[i2++]]
      ].join("");
    }
    module2.exports = bytesToUuid;
  }
});

// node_modules/uuid/v1.js
var require_v1 = __commonJS({
  "node_modules/uuid/v1.js"(exports2, module2) {
    var rng = require_rng();
    var bytesToUuid = require_bytesToUuid();
    var _nodeId;
    var _clockseq;
    var _lastMSecs = 0;
    var _lastNSecs = 0;
    function v1(options, buf, offset) {
      var i = buf && offset || 0;
      var b = buf || [];
      options = options || {};
      var node = options.node || _nodeId;
      var clockseq = options.clockseq !== void 0 ? options.clockseq : _clockseq;
      if (node == null || clockseq == null) {
        var seedBytes = rng();
        if (node == null) {
          node = _nodeId = [
            seedBytes[0] | 1,
            seedBytes[1],
            seedBytes[2],
            seedBytes[3],
            seedBytes[4],
            seedBytes[5]
          ];
        }
        if (clockseq == null) {
          clockseq = _clockseq = (seedBytes[6] << 8 | seedBytes[7]) & 16383;
        }
      }
      var msecs = options.msecs !== void 0 ? options.msecs : (/* @__PURE__ */ new Date()).getTime();
      var nsecs = options.nsecs !== void 0 ? options.nsecs : _lastNSecs + 1;
      var dt = msecs - _lastMSecs + (nsecs - _lastNSecs) / 1e4;
      if (dt < 0 && options.clockseq === void 0) {
        clockseq = clockseq + 1 & 16383;
      }
      if ((dt < 0 || msecs > _lastMSecs) && options.nsecs === void 0) {
        nsecs = 0;
      }
      if (nsecs >= 1e4) {
        throw new Error("uuid.v1(): Can't create more than 10M uuids/sec");
      }
      _lastMSecs = msecs;
      _lastNSecs = nsecs;
      _clockseq = clockseq;
      msecs += 122192928e5;
      var tl = ((msecs & 268435455) * 1e4 + nsecs) % 4294967296;
      b[i++] = tl >>> 24 & 255;
      b[i++] = tl >>> 16 & 255;
      b[i++] = tl >>> 8 & 255;
      b[i++] = tl & 255;
      var tmh = msecs / 4294967296 * 1e4 & 268435455;
      b[i++] = tmh >>> 8 & 255;
      b[i++] = tmh & 255;
      b[i++] = tmh >>> 24 & 15 | 16;
      b[i++] = tmh >>> 16 & 255;
      b[i++] = clockseq >>> 8 | 128;
      b[i++] = clockseq & 255;
      for (var n = 0; n < 6; ++n) {
        b[i + n] = node[n];
      }
      return buf ? buf : bytesToUuid(b);
    }
    module2.exports = v1;
  }
});

// node_modules/uuid/v4.js
var require_v4 = __commonJS({
  "node_modules/uuid/v4.js"(exports2, module2) {
    var rng = require_rng();
    var bytesToUuid = require_bytesToUuid();
    function v4(options, buf, offset) {
      var i = buf && offset || 0;
      if (typeof options == "string") {
        buf = options === "binary" ? new Array(16) : null;
        options = null;
      }
      options = options || {};
      var rnds = options.random || (options.rng || rng)();
      rnds[6] = rnds[6] & 15 | 64;
      rnds[8] = rnds[8] & 63 | 128;
      if (buf) {
        for (var ii = 0; ii < 16; ++ii) {
          buf[i + ii] = rnds[ii];
        }
      }
      return buf || bytesToUuid(rnds);
    }
    module2.exports = v4;
  }
});

// node_modules/uuid/index.js
var require_uuid = __commonJS({
  "node_modules/uuid/index.js"(exports2, module2) {
    var v1 = require_v1();
    var v4 = require_v4();
    var uuid = v4;
    uuid.v1 = v1;
    uuid.v4 = v4;
    module2.exports = uuid;
  }
});

// node_modules/temp-dir/index.js
var require_temp_dir = __commonJS({
  "node_modules/temp-dir/index.js"(exports2, module2) {
    "use strict";
    var fs15 = require("fs");
    var os = require("os");
    var tempDirectorySymbol = Symbol.for("__RESOLVED_TEMP_DIRECTORY__");
    if (!global[tempDirectorySymbol]) {
      Object.defineProperty(global, tempDirectorySymbol, {
        value: fs15.realpathSync(os.tmpdir())
      });
    }
    module2.exports = global[tempDirectorySymbol];
  }
});

// node_modules/tempfile/index.js
var require_tempfile = __commonJS({
  "node_modules/tempfile/index.js"(exports2, module2) {
    "use strict";
    var path10 = require("path");
    var uuid = require_uuid();
    var tempDirectory = require_temp_dir();
    module2.exports = (extension = "") => path10.join(tempDirectory, uuid.v4() + extension);
  }
});

// node_modules/serve-handler/src/glob-slash.js
var require_glob_slash = __commonJS({
  "node_modules/serve-handler/src/glob-slash.js"(exports2, module2) {
    var path10 = require("path");
    var normalize = (value) => path10.posix.normalize(path10.posix.join("/", value));
    module2.exports = (value) => value.charAt(0) === "!" ? `!${normalize(value.substr(1))}` : normalize(value);
    module2.exports.normalize = normalize;
  }
});

// node_modules/concat-map/index.js
var require_concat_map = __commonJS({
  "node_modules/concat-map/index.js"(exports2, module2) {
    module2.exports = function(xs, fn) {
      var res = [];
      for (var i = 0; i < xs.length; i++) {
        var x = fn(xs[i], i);
        if (isArray(x)) res.push.apply(res, x);
        else res.push(x);
      }
      return res;
    };
    var isArray = Array.isArray || function(xs) {
      return Object.prototype.toString.call(xs) === "[object Array]";
    };
  }
});

// node_modules/balanced-match/index.js
var require_balanced_match = __commonJS({
  "node_modules/balanced-match/index.js"(exports2, module2) {
    "use strict";
    module2.exports = balanced;
    function balanced(a, b, str) {
      if (a instanceof RegExp) a = maybeMatch(a, str);
      if (b instanceof RegExp) b = maybeMatch(b, str);
      var r = range(a, b, str);
      return r && {
        start: r[0],
        end: r[1],
        pre: str.slice(0, r[0]),
        body: str.slice(r[0] + a.length, r[1]),
        post: str.slice(r[1] + b.length)
      };
    }
    function maybeMatch(reg, str) {
      var m = str.match(reg);
      return m ? m[0] : null;
    }
    balanced.range = range;
    function range(a, b, str) {
      var begs, beg, left, right, result;
      var ai = str.indexOf(a);
      var bi = str.indexOf(b, ai + 1);
      var i = ai;
      if (ai >= 0 && bi > 0) {
        if (a === b) {
          return [ai, bi];
        }
        begs = [];
        left = str.length;
        while (i >= 0 && !result) {
          if (i == ai) {
            begs.push(i);
            ai = str.indexOf(a, i + 1);
          } else if (begs.length == 1) {
            result = [begs.pop(), bi];
          } else {
            beg = begs.pop();
            if (beg < left) {
              left = beg;
              right = bi;
            }
            bi = str.indexOf(b, i + 1);
          }
          i = ai < bi && ai >= 0 ? ai : bi;
        }
        if (begs.length) {
          result = [left, right];
        }
      }
      return result;
    }
  }
});

// node_modules/serve-handler/node_modules/brace-expansion/index.js
var require_brace_expansion = __commonJS({
  "node_modules/serve-handler/node_modules/brace-expansion/index.js"(exports2, module2) {
    var concatMap = require_concat_map();
    var balanced = require_balanced_match();
    module2.exports = expandTop;
    var escSlash = "\0SLASH" + Math.random() + "\0";
    var escOpen = "\0OPEN" + Math.random() + "\0";
    var escClose = "\0CLOSE" + Math.random() + "\0";
    var escComma = "\0COMMA" + Math.random() + "\0";
    var escPeriod = "\0PERIOD" + Math.random() + "\0";
    function numeric(str) {
      return parseInt(str, 10) == str ? parseInt(str, 10) : str.charCodeAt(0);
    }
    function escapeBraces(str) {
      return str.split("\\\\").join(escSlash).split("\\{").join(escOpen).split("\\}").join(escClose).split("\\,").join(escComma).split("\\.").join(escPeriod);
    }
    function unescapeBraces(str) {
      return str.split(escSlash).join("\\").split(escOpen).join("{").split(escClose).join("}").split(escComma).join(",").split(escPeriod).join(".");
    }
    function parseCommaParts(str) {
      if (!str)
        return [""];
      var parts = [];
      var m = balanced("{", "}", str);
      if (!m)
        return str.split(",");
      var pre = m.pre;
      var body = m.body;
      var post = m.post;
      var p = pre.split(",");
      p[p.length - 1] += "{" + body + "}";
      var postParts = parseCommaParts(post);
      if (post.length) {
        p[p.length - 1] += postParts.shift();
        p.push.apply(p, postParts);
      }
      parts.push.apply(parts, p);
      return parts;
    }
    function expandTop(str) {
      if (!str)
        return [];
      if (str.substr(0, 2) === "{}") {
        str = "\\{\\}" + str.substr(2);
      }
      return expand(escapeBraces(str), true).map(unescapeBraces);
    }
    function embrace(str) {
      return "{" + str + "}";
    }
    function isPadded(el) {
      return /^-?0\d/.test(el);
    }
    function lte(i, y) {
      return i <= y;
    }
    function gte(i, y) {
      return i >= y;
    }
    function expand(str, isTop) {
      var expansions = [];
      var m = balanced("{", "}", str);
      if (!m || /\$$/.test(m.pre)) return [str];
      var isNumericSequence = /^-?\d+\.\.-?\d+(?:\.\.-?\d+)?$/.test(m.body);
      var isAlphaSequence = /^[a-zA-Z]\.\.[a-zA-Z](?:\.\.-?\d+)?$/.test(m.body);
      var isSequence = isNumericSequence || isAlphaSequence;
      var isOptions = m.body.indexOf(",") >= 0;
      if (!isSequence && !isOptions) {
        if (m.post.match(/,(?!,).*\}/)) {
          str = m.pre + "{" + m.body + escClose + m.post;
          return expand(str);
        }
        return [str];
      }
      var n;
      if (isSequence) {
        n = m.body.split(/\.\./);
      } else {
        n = parseCommaParts(m.body);
        if (n.length === 1) {
          n = expand(n[0], false).map(embrace);
          if (n.length === 1) {
            var post = m.post.length ? expand(m.post, false) : [""];
            return post.map(function(p) {
              return m.pre + n[0] + p;
            });
          }
        }
      }
      var pre = m.pre;
      var post = m.post.length ? expand(m.post, false) : [""];
      var N;
      if (isSequence) {
        var x = numeric(n[0]);
        var y = numeric(n[1]);
        var width = Math.max(n[0].length, n[1].length);
        var incr = n.length == 3 ? Math.abs(numeric(n[2])) : 1;
        var test = lte;
        var reverse = y < x;
        if (reverse) {
          incr *= -1;
          test = gte;
        }
        var pad = n.some(isPadded);
        N = [];
        for (var i = x; test(i, y); i += incr) {
          var c;
          if (isAlphaSequence) {
            c = String.fromCharCode(i);
            if (c === "\\")
              c = "";
          } else {
            c = String(i);
            if (pad) {
              var need = width - c.length;
              if (need > 0) {
                var z = new Array(need + 1).join("0");
                if (i < 0)
                  c = "-" + z + c.slice(1);
                else
                  c = z + c;
              }
            }
          }
          N.push(c);
        }
      } else {
        N = concatMap(n, function(el) {
          return expand(el, false);
        });
      }
      for (var j = 0; j < N.length; j++) {
        for (var k = 0; k < post.length; k++) {
          var expansion = pre + N[j] + post[k];
          if (!isTop || isSequence || expansion)
            expansions.push(expansion);
        }
      }
      return expansions;
    }
  }
});

// node_modules/serve-handler/node_modules/minimatch/minimatch.js
var require_minimatch = __commonJS({
  "node_modules/serve-handler/node_modules/minimatch/minimatch.js"(exports2, module2) {
    module2.exports = minimatch;
    minimatch.Minimatch = Minimatch;
    var path10 = (function() {
      try {
        return require("path");
      } catch (e) {
      }
    })() || {
      sep: "/"
    };
    minimatch.sep = path10.sep;
    var GLOBSTAR = minimatch.GLOBSTAR = Minimatch.GLOBSTAR = {};
    var expand = require_brace_expansion();
    var plTypes = {
      "!": { open: "(?:(?!(?:", close: "))[^/]*?)" },
      "?": { open: "(?:", close: ")?" },
      "+": { open: "(?:", close: ")+" },
      "*": { open: "(?:", close: ")*" },
      "@": { open: "(?:", close: ")" }
    };
    var qmark = "[^/]";
    var star = qmark + "*?";
    var twoStarDot = "(?:(?!(?:\\/|^)(?:\\.{1,2})($|\\/)).)*?";
    var twoStarNoDot = "(?:(?!(?:\\/|^)\\.).)*?";
    var reSpecials = charSet("().*{}+?[]^$\\!");
    function charSet(s) {
      return s.split("").reduce(function(set, c) {
        set[c] = true;
        return set;
      }, {});
    }
    var slashSplit = /\/+/;
    minimatch.filter = filter;
    function filter(pattern, options) {
      options = options || {};
      return function(p, i, list) {
        return minimatch(p, pattern, options);
      };
    }
    function ext(a, b) {
      b = b || {};
      var t = {};
      Object.keys(a).forEach(function(k) {
        t[k] = a[k];
      });
      Object.keys(b).forEach(function(k) {
        t[k] = b[k];
      });
      return t;
    }
    minimatch.defaults = function(def) {
      if (!def || typeof def !== "object" || !Object.keys(def).length) {
        return minimatch;
      }
      var orig = minimatch;
      var m = function minimatch2(p, pattern, options) {
        return orig(p, pattern, ext(def, options));
      };
      m.Minimatch = function Minimatch2(pattern, options) {
        return new orig.Minimatch(pattern, ext(def, options));
      };
      m.Minimatch.defaults = function defaults(options) {
        return orig.defaults(ext(def, options)).Minimatch;
      };
      m.filter = function filter2(pattern, options) {
        return orig.filter(pattern, ext(def, options));
      };
      m.defaults = function defaults(options) {
        return orig.defaults(ext(def, options));
      };
      m.makeRe = function makeRe2(pattern, options) {
        return orig.makeRe(pattern, ext(def, options));
      };
      m.braceExpand = function braceExpand2(pattern, options) {
        return orig.braceExpand(pattern, ext(def, options));
      };
      m.match = function(list, pattern, options) {
        return orig.match(list, pattern, ext(def, options));
      };
      return m;
    };
    Minimatch.defaults = function(def) {
      return minimatch.defaults(def).Minimatch;
    };
    function minimatch(p, pattern, options) {
      assertValidPattern(pattern);
      if (!options) options = {};
      if (!options.nocomment && pattern.charAt(0) === "#") {
        return false;
      }
      return new Minimatch(pattern, options).match(p);
    }
    function Minimatch(pattern, options) {
      if (!(this instanceof Minimatch)) {
        return new Minimatch(pattern, options);
      }
      assertValidPattern(pattern);
      if (!options) options = {};
      pattern = pattern.trim();
      if (!options.allowWindowsEscape && path10.sep !== "/") {
        pattern = pattern.split(path10.sep).join("/");
      }
      this.options = options;
      this.set = [];
      this.pattern = pattern;
      this.regexp = null;
      this.negate = false;
      this.comment = false;
      this.empty = false;
      this.partial = !!options.partial;
      this.make();
    }
    Minimatch.prototype.debug = function() {
    };
    Minimatch.prototype.make = make;
    function make() {
      var pattern = this.pattern;
      var options = this.options;
      if (!options.nocomment && pattern.charAt(0) === "#") {
        this.comment = true;
        return;
      }
      if (!pattern) {
        this.empty = true;
        return;
      }
      this.parseNegate();
      var set = this.globSet = this.braceExpand();
      if (options.debug) this.debug = function debug() {
        console.error.apply(console, arguments);
      };
      this.debug(this.pattern, set);
      set = this.globParts = set.map(function(s) {
        return s.split(slashSplit);
      });
      this.debug(this.pattern, set);
      set = set.map(function(s, si, set2) {
        return s.map(this.parse, this);
      }, this);
      this.debug(this.pattern, set);
      set = set.filter(function(s) {
        return s.indexOf(false) === -1;
      });
      this.debug(this.pattern, set);
      this.set = set;
    }
    Minimatch.prototype.parseNegate = parseNegate;
    function parseNegate() {
      var pattern = this.pattern;
      var negate = false;
      var options = this.options;
      var negateOffset = 0;
      if (options.nonegate) return;
      for (var i = 0, l = pattern.length; i < l && pattern.charAt(i) === "!"; i++) {
        negate = !negate;
        negateOffset++;
      }
      if (negateOffset) this.pattern = pattern.substr(negateOffset);
      this.negate = negate;
    }
    minimatch.braceExpand = function(pattern, options) {
      return braceExpand(pattern, options);
    };
    Minimatch.prototype.braceExpand = braceExpand;
    function braceExpand(pattern, options) {
      if (!options) {
        if (this instanceof Minimatch) {
          options = this.options;
        } else {
          options = {};
        }
      }
      pattern = typeof pattern === "undefined" ? this.pattern : pattern;
      assertValidPattern(pattern);
      if (options.nobrace || !/\{(?:(?!\{).)*\}/.test(pattern)) {
        return [pattern];
      }
      return expand(pattern);
    }
    var MAX_PATTERN_LENGTH = 1024 * 64;
    var assertValidPattern = function(pattern) {
      if (typeof pattern !== "string") {
        throw new TypeError("invalid pattern");
      }
      if (pattern.length > MAX_PATTERN_LENGTH) {
        throw new TypeError("pattern is too long");
      }
    };
    Minimatch.prototype.parse = parse;
    var SUBPARSE = {};
    function parse(pattern, isSub) {
      assertValidPattern(pattern);
      var options = this.options;
      if (pattern === "**") {
        if (!options.noglobstar)
          return GLOBSTAR;
        else
          pattern = "*";
      }
      if (pattern === "") return "";
      var re = "";
      var hasMagic = !!options.nocase;
      var escaping = false;
      var patternListStack = [];
      var negativeLists = [];
      var stateChar;
      var inClass = false;
      var reClassStart = -1;
      var classStart = -1;
      var patternStart = pattern.charAt(0) === "." ? "" : options.dot ? "(?!(?:^|\\/)\\.{1,2}(?:$|\\/))" : "(?!\\.)";
      var self2 = this;
      function clearStateChar() {
        if (stateChar) {
          switch (stateChar) {
            case "*":
              re += star;
              hasMagic = true;
              break;
            case "?":
              re += qmark;
              hasMagic = true;
              break;
            default:
              re += "\\" + stateChar;
              break;
          }
          self2.debug("clearStateChar %j %j", stateChar, re);
          stateChar = false;
        }
      }
      for (var i = 0, len = pattern.length, c; i < len && (c = pattern.charAt(i)); i++) {
        this.debug("%s	%s %s %j", pattern, i, re, c);
        if (escaping && reSpecials[c]) {
          re += "\\" + c;
          escaping = false;
          continue;
        }
        switch (c) {
          /* istanbul ignore next */
          case "/": {
            return false;
          }
          case "\\":
            clearStateChar();
            escaping = true;
            continue;
          // the various stateChar values
          // for the "extglob" stuff.
          case "?":
          case "*":
          case "+":
          case "@":
          case "!":
            this.debug("%s	%s %s %j <-- stateChar", pattern, i, re, c);
            if (inClass) {
              this.debug("  in class");
              if (c === "!" && i === classStart + 1) c = "^";
              re += c;
              continue;
            }
            self2.debug("call clearStateChar %j", stateChar);
            clearStateChar();
            stateChar = c;
            if (options.noext) clearStateChar();
            continue;
          case "(":
            if (inClass) {
              re += "(";
              continue;
            }
            if (!stateChar) {
              re += "\\(";
              continue;
            }
            patternListStack.push({
              type: stateChar,
              start: i - 1,
              reStart: re.length,
              open: plTypes[stateChar].open,
              close: plTypes[stateChar].close
            });
            re += stateChar === "!" ? "(?:(?!(?:" : "(?:";
            this.debug("plType %j %j", stateChar, re);
            stateChar = false;
            continue;
          case ")":
            if (inClass || !patternListStack.length) {
              re += "\\)";
              continue;
            }
            clearStateChar();
            hasMagic = true;
            var pl = patternListStack.pop();
            re += pl.close;
            if (pl.type === "!") {
              negativeLists.push(pl);
            }
            pl.reEnd = re.length;
            continue;
          case "|":
            if (inClass || !patternListStack.length || escaping) {
              re += "\\|";
              escaping = false;
              continue;
            }
            clearStateChar();
            re += "|";
            continue;
          // these are mostly the same in regexp and glob
          case "[":
            clearStateChar();
            if (inClass) {
              re += "\\" + c;
              continue;
            }
            inClass = true;
            classStart = i;
            reClassStart = re.length;
            re += c;
            continue;
          case "]":
            if (i === classStart + 1 || !inClass) {
              re += "\\" + c;
              escaping = false;
              continue;
            }
            var cs = pattern.substring(classStart + 1, i);
            try {
              RegExp("[" + cs + "]");
            } catch (er) {
              var sp = this.parse(cs, SUBPARSE);
              re = re.substr(0, reClassStart) + "\\[" + sp[0] + "\\]";
              hasMagic = hasMagic || sp[1];
              inClass = false;
              continue;
            }
            hasMagic = true;
            inClass = false;
            re += c;
            continue;
          default:
            clearStateChar();
            if (escaping) {
              escaping = false;
            } else if (reSpecials[c] && !(c === "^" && inClass)) {
              re += "\\";
            }
            re += c;
        }
      }
      if (inClass) {
        cs = pattern.substr(classStart + 1);
        sp = this.parse(cs, SUBPARSE);
        re = re.substr(0, reClassStart) + "\\[" + sp[0];
        hasMagic = hasMagic || sp[1];
      }
      for (pl = patternListStack.pop(); pl; pl = patternListStack.pop()) {
        var tail = re.slice(pl.reStart + pl.open.length);
        this.debug("setting tail", re, pl);
        tail = tail.replace(/((?:\\{2}){0,64})(\\?)\|/g, function(_, $1, $2) {
          if (!$2) {
            $2 = "\\";
          }
          return $1 + $1 + $2 + "|";
        });
        this.debug("tail=%j\n   %s", tail, tail, pl, re);
        var t = pl.type === "*" ? star : pl.type === "?" ? qmark : "\\" + pl.type;
        hasMagic = true;
        re = re.slice(0, pl.reStart) + t + "\\(" + tail;
      }
      clearStateChar();
      if (escaping) {
        re += "\\\\";
      }
      var addPatternStart = false;
      switch (re.charAt(0)) {
        case "[":
        case ".":
        case "(":
          addPatternStart = true;
      }
      for (var n = negativeLists.length - 1; n > -1; n--) {
        var nl = negativeLists[n];
        var nlBefore = re.slice(0, nl.reStart);
        var nlFirst = re.slice(nl.reStart, nl.reEnd - 8);
        var nlLast = re.slice(nl.reEnd - 8, nl.reEnd);
        var nlAfter = re.slice(nl.reEnd);
        nlLast += nlAfter;
        var openParensBefore = nlBefore.split("(").length - 1;
        var cleanAfter = nlAfter;
        for (i = 0; i < openParensBefore; i++) {
          cleanAfter = cleanAfter.replace(/\)[+*?]?/, "");
        }
        nlAfter = cleanAfter;
        var dollar = "";
        if (nlAfter === "" && isSub !== SUBPARSE) {
          dollar = "$";
        }
        var newRe = nlBefore + nlFirst + nlAfter + dollar + nlLast;
        re = newRe;
      }
      if (re !== "" && hasMagic) {
        re = "(?=.)" + re;
      }
      if (addPatternStart) {
        re = patternStart + re;
      }
      if (isSub === SUBPARSE) {
        return [re, hasMagic];
      }
      if (!hasMagic) {
        return globUnescape(pattern);
      }
      var flags = options.nocase ? "i" : "";
      try {
        var regExp = new RegExp("^" + re + "$", flags);
      } catch (er) {
        return new RegExp("$.");
      }
      regExp._glob = pattern;
      regExp._src = re;
      return regExp;
    }
    minimatch.makeRe = function(pattern, options) {
      return new Minimatch(pattern, options || {}).makeRe();
    };
    Minimatch.prototype.makeRe = makeRe;
    function makeRe() {
      if (this.regexp || this.regexp === false) return this.regexp;
      var set = this.set;
      if (!set.length) {
        this.regexp = false;
        return this.regexp;
      }
      var options = this.options;
      var twoStar = options.noglobstar ? star : options.dot ? twoStarDot : twoStarNoDot;
      var flags = options.nocase ? "i" : "";
      var re = set.map(function(pattern) {
        return pattern.map(function(p) {
          return p === GLOBSTAR ? twoStar : typeof p === "string" ? regExpEscape(p) : p._src;
        }).join("\\/");
      }).join("|");
      re = "^(?:" + re + ")$";
      if (this.negate) re = "^(?!" + re + ").*$";
      try {
        this.regexp = new RegExp(re, flags);
      } catch (ex) {
        this.regexp = false;
      }
      return this.regexp;
    }
    minimatch.match = function(list, pattern, options) {
      options = options || {};
      var mm = new Minimatch(pattern, options);
      list = list.filter(function(f) {
        return mm.match(f);
      });
      if (mm.options.nonull && !list.length) {
        list.push(pattern);
      }
      return list;
    };
    Minimatch.prototype.match = function match(f, partial) {
      if (typeof partial === "undefined") partial = this.partial;
      this.debug("match", f, this.pattern);
      if (this.comment) return false;
      if (this.empty) return f === "";
      if (f === "/" && partial) return true;
      var options = this.options;
      if (path10.sep !== "/") {
        f = f.split(path10.sep).join("/");
      }
      f = f.split(slashSplit);
      this.debug(this.pattern, "split", f);
      var set = this.set;
      this.debug(this.pattern, "set", set);
      var filename;
      var i;
      for (i = f.length - 1; i >= 0; i--) {
        filename = f[i];
        if (filename) break;
      }
      for (i = 0; i < set.length; i++) {
        var pattern = set[i];
        var file = f;
        if (options.matchBase && pattern.length === 1) {
          file = [filename];
        }
        var hit = this.matchOne(file, pattern, partial);
        if (hit) {
          if (options.flipNegate) return true;
          return !this.negate;
        }
      }
      if (options.flipNegate) return false;
      return this.negate;
    };
    Minimatch.prototype.matchOne = function(file, pattern, partial) {
      var options = this.options;
      this.debug(
        "matchOne",
        { "this": this, file, pattern }
      );
      this.debug("matchOne", file.length, pattern.length);
      for (var fi = 0, pi = 0, fl = file.length, pl = pattern.length; fi < fl && pi < pl; fi++, pi++) {
        this.debug("matchOne loop");
        var p = pattern[pi];
        var f = file[fi];
        this.debug(pattern, p, f);
        if (p === false) return false;
        if (p === GLOBSTAR) {
          this.debug("GLOBSTAR", [pattern, p, f]);
          var fr = fi;
          var pr = pi + 1;
          if (pr === pl) {
            this.debug("** at the end");
            for (; fi < fl; fi++) {
              if (file[fi] === "." || file[fi] === ".." || !options.dot && file[fi].charAt(0) === ".") return false;
            }
            return true;
          }
          while (fr < fl) {
            var swallowee = file[fr];
            this.debug("\nglobstar while", file, fr, pattern, pr, swallowee);
            if (this.matchOne(file.slice(fr), pattern.slice(pr), partial)) {
              this.debug("globstar found match!", fr, fl, swallowee);
              return true;
            } else {
              if (swallowee === "." || swallowee === ".." || !options.dot && swallowee.charAt(0) === ".") {
                this.debug("dot detected!", file, fr, pattern, pr);
                break;
              }
              this.debug("globstar swallow a segment, and continue");
              fr++;
            }
          }
          if (partial) {
            this.debug("\n>>> no match, partial?", file, fr, pattern, pr);
            if (fr === fl) return true;
          }
          return false;
        }
        var hit;
        if (typeof p === "string") {
          hit = f === p;
          this.debug("string match", p, f, hit);
        } else {
          hit = f.match(p);
          this.debug("pattern match", p, f, hit);
        }
        if (!hit) return false;
      }
      if (fi === fl && pi === pl) {
        return true;
      } else if (fi === fl) {
        return partial;
      } else if (pi === pl) {
        return fi === fl - 1 && file[fi] === "";
      }
      throw new Error("wtf?");
    };
    function globUnescape(s) {
      return s.replace(/\\(.)/g, "$1");
    }
    function regExpEscape(s) {
      return s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
    }
  }
});

// node_modules/path-to-regexp/index.js
var require_path_to_regexp = __commonJS({
  "node_modules/path-to-regexp/index.js"(exports2, module2) {
    module2.exports = pathToRegexp;
    module2.exports.match = match;
    module2.exports.regexpToFunction = regexpToFunction;
    module2.exports.parse = parse;
    module2.exports.compile = compile;
    module2.exports.tokensToFunction = tokensToFunction;
    module2.exports.tokensToRegExp = tokensToRegExp;
    var DEFAULT_DELIMITER = "/";
    var PATH_REGEXP = new RegExp([
      // Match escaped characters that would otherwise appear in future matches.
      // This allows the user to escape special characters that won't transform.
      "(\\\\.)",
      // Match Express-style parameters and un-named parameters with a prefix
      // and optional suffixes. Matches appear as:
      //
      // ":test(\\d+)?" => ["test", "\d+", undefined, "?"]
      // "(\\d+)"  => [undefined, undefined, "\d+", undefined]
      "(?:\\:(\\w+)(?:\\(((?:\\\\.|[^\\\\()])+)\\))?|\\(((?:\\\\.|[^\\\\()])+)\\))([+*?])?"
    ].join("|"), "g");
    function parse(str, options) {
      var tokens = [];
      var key = 0;
      var index = 0;
      var path10 = "";
      var defaultDelimiter = options && options.delimiter || DEFAULT_DELIMITER;
      var whitelist = options && options.whitelist || void 0;
      var pathEscaped = false;
      var res;
      while ((res = PATH_REGEXP.exec(str)) !== null) {
        var m = res[0];
        var escaped = res[1];
        var offset = res.index;
        path10 += str.slice(index, offset);
        index = offset + m.length;
        if (escaped) {
          path10 += escaped[1];
          pathEscaped = true;
          continue;
        }
        var prev = "";
        var name = res[2];
        var capture = res[3];
        var group10 = res[4];
        var modifier = res[5];
        if (!pathEscaped && path10.length) {
          var k = path10.length - 1;
          var c = path10[k];
          var matches = whitelist ? whitelist.indexOf(c) > -1 : true;
          if (matches) {
            prev = c;
            path10 = path10.slice(0, k);
          }
        }
        if (path10) {
          tokens.push(path10);
          path10 = "";
          pathEscaped = false;
        }
        var repeat = modifier === "+" || modifier === "*";
        var optional = modifier === "?" || modifier === "*";
        var pattern = capture || group10;
        var delimiter = prev || defaultDelimiter;
        var prevText = prev || (typeof tokens[tokens.length - 1] === "string" ? tokens[tokens.length - 1] : "");
        tokens.push({
          name: name || key++,
          prefix: prev,
          delimiter,
          optional,
          repeat,
          pattern: pattern ? escapeGroup(pattern) : restrictBacktrack(delimiter, defaultDelimiter, prevText)
        });
      }
      if (path10 || index < str.length) {
        tokens.push(path10 + str.substr(index));
      }
      return tokens;
    }
    function restrictBacktrack(delimiter, defaultDelimiter, prevText) {
      var charGroup = "[^" + escapeString(delimiter === defaultDelimiter ? delimiter : delimiter + defaultDelimiter) + "]";
      if (!prevText || prevText.indexOf(delimiter) > -1 || prevText.indexOf(defaultDelimiter) > -1) {
        return charGroup + "+?";
      }
      return escapeString(prevText) + "|(?:(?!" + escapeString(prevText) + ")" + charGroup + ")+?";
    }
    function compile(str, options) {
      return tokensToFunction(parse(str, options), options);
    }
    function match(str, options) {
      var keys = [];
      var re = pathToRegexp(str, keys, options);
      return regexpToFunction(re, keys);
    }
    function regexpToFunction(re, keys) {
      return function(pathname, options) {
        var m = re.exec(pathname);
        if (!m) return false;
        var path10 = m[0];
        var index = m.index;
        var params = {};
        var decode = options && options.decode || decodeURIComponent;
        for (var i = 1; i < m.length; i++) {
          if (m[i] === void 0) continue;
          var key = keys[i - 1];
          if (key.repeat) {
            params[key.name] = m[i].split(key.delimiter).map(function(value) {
              return decode(value, key);
            });
          } else {
            params[key.name] = decode(m[i], key);
          }
        }
        return { path: path10, index, params };
      };
    }
    function tokensToFunction(tokens, options) {
      var matches = new Array(tokens.length);
      for (var i = 0; i < tokens.length; i++) {
        if (typeof tokens[i] === "object") {
          matches[i] = new RegExp("^(?:" + tokens[i].pattern + ")$", flags(options));
        }
      }
      return function(data, options2) {
        var path10 = "";
        var encode = options2 && options2.encode || encodeURIComponent;
        var validate = options2 ? options2.validate !== false : true;
        for (var i2 = 0; i2 < tokens.length; i2++) {
          var token = tokens[i2];
          if (typeof token === "string") {
            path10 += token;
            continue;
          }
          var value = data ? data[token.name] : void 0;
          var segment;
          if (Array.isArray(value)) {
            if (!token.repeat) {
              throw new TypeError('Expected "' + token.name + '" to not repeat, but got array');
            }
            if (value.length === 0) {
              if (token.optional) continue;
              throw new TypeError('Expected "' + token.name + '" to not be empty');
            }
            for (var j = 0; j < value.length; j++) {
              segment = encode(value[j], token);
              if (validate && !matches[i2].test(segment)) {
                throw new TypeError('Expected all "' + token.name + '" to match "' + token.pattern + '"');
              }
              path10 += (j === 0 ? token.prefix : token.delimiter) + segment;
            }
            continue;
          }
          if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
            segment = encode(String(value), token);
            if (validate && !matches[i2].test(segment)) {
              throw new TypeError('Expected "' + token.name + '" to match "' + token.pattern + '", but got "' + segment + '"');
            }
            path10 += token.prefix + segment;
            continue;
          }
          if (token.optional) continue;
          throw new TypeError('Expected "' + token.name + '" to be ' + (token.repeat ? "an array" : "a string"));
        }
        return path10;
      };
    }
    function escapeString(str) {
      return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
    }
    function escapeGroup(group10) {
      return group10.replace(/([=!:$/()])/g, "\\$1");
    }
    function flags(options) {
      return options && options.sensitive ? "" : "i";
    }
    function regexpToRegexp(path10, keys) {
      if (!keys) return path10;
      var groups = path10.source.match(/\((?!\?)/g);
      if (groups) {
        for (var i = 0; i < groups.length; i++) {
          keys.push({
            name: i,
            prefix: null,
            delimiter: null,
            optional: false,
            repeat: false,
            pattern: null
          });
        }
      }
      return path10;
    }
    function arrayToRegexp(path10, keys, options) {
      var parts = [];
      for (var i = 0; i < path10.length; i++) {
        parts.push(pathToRegexp(path10[i], keys, options).source);
      }
      return new RegExp("(?:" + parts.join("|") + ")", flags(options));
    }
    function stringToRegexp(path10, keys, options) {
      return tokensToRegExp(parse(path10, options), keys, options);
    }
    function tokensToRegExp(tokens, keys, options) {
      options = options || {};
      var strict = options.strict;
      var start = options.start !== false;
      var end = options.end !== false;
      var delimiter = options.delimiter || DEFAULT_DELIMITER;
      var endsWith = [].concat(options.endsWith || []).map(escapeString).concat("$").join("|");
      var route = start ? "^" : "";
      for (var i = 0; i < tokens.length; i++) {
        var token = tokens[i];
        if (typeof token === "string") {
          route += escapeString(token);
        } else {
          var capture = token.repeat ? "(?:" + token.pattern + ")(?:" + escapeString(token.delimiter) + "(?:" + token.pattern + "))*" : token.pattern;
          if (keys) keys.push(token);
          if (token.optional) {
            if (!token.prefix) {
              route += "(" + capture + ")?";
            } else {
              route += "(?:" + escapeString(token.prefix) + "(" + capture + "))?";
            }
          } else {
            route += escapeString(token.prefix) + "(" + capture + ")";
          }
        }
      }
      if (end) {
        if (!strict) route += "(?:" + escapeString(delimiter) + ")?";
        route += endsWith === "$" ? "$" : "(?=" + endsWith + ")";
      } else {
        var endToken = tokens[tokens.length - 1];
        var isEndDelimited = typeof endToken === "string" ? endToken[endToken.length - 1] === delimiter : endToken === void 0;
        if (!strict) route += "(?:" + escapeString(delimiter) + "(?=" + endsWith + "))?";
        if (!isEndDelimited) route += "(?=" + escapeString(delimiter) + "|" + endsWith + ")";
      }
      return new RegExp(route, flags(options));
    }
    function pathToRegexp(path10, keys, options) {
      if (path10 instanceof RegExp) {
        return regexpToRegexp(path10, keys);
      }
      if (Array.isArray(path10)) {
        return arrayToRegexp(
          /** @type {!Array} */
          path10,
          keys,
          options
        );
      }
      return stringToRegexp(
        /** @type {string} */
        path10,
        keys,
        options
      );
    }
  }
});

// node_modules/serve-handler/node_modules/mime-db/db.json
var require_db = __commonJS({
  "node_modules/serve-handler/node_modules/mime-db/db.json"(exports2, module2) {
    module2.exports = {
      "application/1d-interleaved-parityfec": {
        source: "iana"
      },
      "application/3gpdash-qoe-report+xml": {
        source: "iana"
      },
      "application/3gpp-ims+xml": {
        source: "iana"
      },
      "application/a2l": {
        source: "iana"
      },
      "application/activemessage": {
        source: "iana"
      },
      "application/alto-costmap+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-costmapfilter+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-directory+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-endpointcost+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-endpointcostparams+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-endpointprop+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-endpointpropparams+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-error+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-networkmap+json": {
        source: "iana",
        compressible: true
      },
      "application/alto-networkmapfilter+json": {
        source: "iana",
        compressible: true
      },
      "application/aml": {
        source: "iana"
      },
      "application/andrew-inset": {
        source: "iana",
        extensions: ["ez"]
      },
      "application/applefile": {
        source: "iana"
      },
      "application/applixware": {
        source: "apache",
        extensions: ["aw"]
      },
      "application/atf": {
        source: "iana"
      },
      "application/atfx": {
        source: "iana"
      },
      "application/atom+xml": {
        source: "iana",
        compressible: true,
        extensions: ["atom"]
      },
      "application/atomcat+xml": {
        source: "iana",
        extensions: ["atomcat"]
      },
      "application/atomdeleted+xml": {
        source: "iana"
      },
      "application/atomicmail": {
        source: "iana"
      },
      "application/atomsvc+xml": {
        source: "iana",
        extensions: ["atomsvc"]
      },
      "application/atxml": {
        source: "iana"
      },
      "application/auth-policy+xml": {
        source: "iana"
      },
      "application/bacnet-xdd+zip": {
        source: "iana"
      },
      "application/batch-smtp": {
        source: "iana"
      },
      "application/bdoc": {
        compressible: false,
        extensions: ["bdoc"]
      },
      "application/beep+xml": {
        source: "iana"
      },
      "application/calendar+json": {
        source: "iana",
        compressible: true
      },
      "application/calendar+xml": {
        source: "iana"
      },
      "application/call-completion": {
        source: "iana"
      },
      "application/cals-1840": {
        source: "iana"
      },
      "application/cbor": {
        source: "iana"
      },
      "application/cccex": {
        source: "iana"
      },
      "application/ccmp+xml": {
        source: "iana"
      },
      "application/ccxml+xml": {
        source: "iana",
        extensions: ["ccxml"]
      },
      "application/cdfx+xml": {
        source: "iana"
      },
      "application/cdmi-capability": {
        source: "iana",
        extensions: ["cdmia"]
      },
      "application/cdmi-container": {
        source: "iana",
        extensions: ["cdmic"]
      },
      "application/cdmi-domain": {
        source: "iana",
        extensions: ["cdmid"]
      },
      "application/cdmi-object": {
        source: "iana",
        extensions: ["cdmio"]
      },
      "application/cdmi-queue": {
        source: "iana",
        extensions: ["cdmiq"]
      },
      "application/cdni": {
        source: "iana"
      },
      "application/cea": {
        source: "iana"
      },
      "application/cea-2018+xml": {
        source: "iana"
      },
      "application/cellml+xml": {
        source: "iana"
      },
      "application/cfw": {
        source: "iana"
      },
      "application/clue_info+xml": {
        source: "iana"
      },
      "application/cms": {
        source: "iana"
      },
      "application/cnrp+xml": {
        source: "iana"
      },
      "application/coap-group+json": {
        source: "iana",
        compressible: true
      },
      "application/coap-payload": {
        source: "iana"
      },
      "application/commonground": {
        source: "iana"
      },
      "application/conference-info+xml": {
        source: "iana"
      },
      "application/cose": {
        source: "iana"
      },
      "application/cose-key": {
        source: "iana"
      },
      "application/cose-key-set": {
        source: "iana"
      },
      "application/cpl+xml": {
        source: "iana"
      },
      "application/csrattrs": {
        source: "iana"
      },
      "application/csta+xml": {
        source: "iana"
      },
      "application/cstadata+xml": {
        source: "iana"
      },
      "application/csvm+json": {
        source: "iana",
        compressible: true
      },
      "application/cu-seeme": {
        source: "apache",
        extensions: ["cu"]
      },
      "application/cybercash": {
        source: "iana"
      },
      "application/dart": {
        compressible: true
      },
      "application/dash+xml": {
        source: "iana",
        extensions: ["mpd"]
      },
      "application/dashdelta": {
        source: "iana"
      },
      "application/davmount+xml": {
        source: "iana",
        extensions: ["davmount"]
      },
      "application/dca-rft": {
        source: "iana"
      },
      "application/dcd": {
        source: "iana"
      },
      "application/dec-dx": {
        source: "iana"
      },
      "application/dialog-info+xml": {
        source: "iana"
      },
      "application/dicom": {
        source: "iana"
      },
      "application/dicom+json": {
        source: "iana",
        compressible: true
      },
      "application/dicom+xml": {
        source: "iana"
      },
      "application/dii": {
        source: "iana"
      },
      "application/dit": {
        source: "iana"
      },
      "application/dns": {
        source: "iana"
      },
      "application/docbook+xml": {
        source: "apache",
        extensions: ["dbk"]
      },
      "application/dskpp+xml": {
        source: "iana"
      },
      "application/dssc+der": {
        source: "iana",
        extensions: ["dssc"]
      },
      "application/dssc+xml": {
        source: "iana",
        extensions: ["xdssc"]
      },
      "application/dvcs": {
        source: "iana"
      },
      "application/ecmascript": {
        source: "iana",
        compressible: true,
        extensions: ["ecma"]
      },
      "application/edi-consent": {
        source: "iana"
      },
      "application/edi-x12": {
        source: "iana",
        compressible: false
      },
      "application/edifact": {
        source: "iana",
        compressible: false
      },
      "application/efi": {
        source: "iana"
      },
      "application/emergencycalldata.comment+xml": {
        source: "iana"
      },
      "application/emergencycalldata.control+xml": {
        source: "iana"
      },
      "application/emergencycalldata.deviceinfo+xml": {
        source: "iana"
      },
      "application/emergencycalldata.ecall.msd": {
        source: "iana"
      },
      "application/emergencycalldata.providerinfo+xml": {
        source: "iana"
      },
      "application/emergencycalldata.serviceinfo+xml": {
        source: "iana"
      },
      "application/emergencycalldata.subscriberinfo+xml": {
        source: "iana"
      },
      "application/emergencycalldata.veds+xml": {
        source: "iana"
      },
      "application/emma+xml": {
        source: "iana",
        extensions: ["emma"]
      },
      "application/emotionml+xml": {
        source: "iana"
      },
      "application/encaprtp": {
        source: "iana"
      },
      "application/epp+xml": {
        source: "iana"
      },
      "application/epub+zip": {
        source: "iana",
        extensions: ["epub"]
      },
      "application/eshop": {
        source: "iana"
      },
      "application/exi": {
        source: "iana",
        extensions: ["exi"]
      },
      "application/fastinfoset": {
        source: "iana"
      },
      "application/fastsoap": {
        source: "iana"
      },
      "application/fdt+xml": {
        source: "iana"
      },
      "application/fhir+xml": {
        source: "iana"
      },
      "application/fido.trusted-apps+json": {
        compressible: true
      },
      "application/fits": {
        source: "iana"
      },
      "application/font-sfnt": {
        source: "iana"
      },
      "application/font-tdpfr": {
        source: "iana",
        extensions: ["pfr"]
      },
      "application/font-woff": {
        source: "iana",
        compressible: false,
        extensions: ["woff"]
      },
      "application/framework-attributes+xml": {
        source: "iana"
      },
      "application/geo+json": {
        source: "iana",
        compressible: true,
        extensions: ["geojson"]
      },
      "application/geo+json-seq": {
        source: "iana"
      },
      "application/geoxacml+xml": {
        source: "iana"
      },
      "application/gml+xml": {
        source: "iana",
        extensions: ["gml"]
      },
      "application/gpx+xml": {
        source: "apache",
        extensions: ["gpx"]
      },
      "application/gxf": {
        source: "apache",
        extensions: ["gxf"]
      },
      "application/gzip": {
        source: "iana",
        compressible: false,
        extensions: ["gz"]
      },
      "application/h224": {
        source: "iana"
      },
      "application/held+xml": {
        source: "iana"
      },
      "application/hjson": {
        extensions: ["hjson"]
      },
      "application/http": {
        source: "iana"
      },
      "application/hyperstudio": {
        source: "iana",
        extensions: ["stk"]
      },
      "application/ibe-key-request+xml": {
        source: "iana"
      },
      "application/ibe-pkg-reply+xml": {
        source: "iana"
      },
      "application/ibe-pp-data": {
        source: "iana"
      },
      "application/iges": {
        source: "iana"
      },
      "application/im-iscomposing+xml": {
        source: "iana"
      },
      "application/index": {
        source: "iana"
      },
      "application/index.cmd": {
        source: "iana"
      },
      "application/index.obj": {
        source: "iana"
      },
      "application/index.response": {
        source: "iana"
      },
      "application/index.vnd": {
        source: "iana"
      },
      "application/inkml+xml": {
        source: "iana",
        extensions: ["ink", "inkml"]
      },
      "application/iotp": {
        source: "iana"
      },
      "application/ipfix": {
        source: "iana",
        extensions: ["ipfix"]
      },
      "application/ipp": {
        source: "iana"
      },
      "application/isup": {
        source: "iana"
      },
      "application/its+xml": {
        source: "iana"
      },
      "application/java-archive": {
        source: "apache",
        compressible: false,
        extensions: ["jar", "war", "ear"]
      },
      "application/java-serialized-object": {
        source: "apache",
        compressible: false,
        extensions: ["ser"]
      },
      "application/java-vm": {
        source: "apache",
        compressible: false,
        extensions: ["class"]
      },
      "application/javascript": {
        source: "iana",
        charset: "UTF-8",
        compressible: true,
        extensions: ["js", "mjs"]
      },
      "application/jf2feed+json": {
        source: "iana",
        compressible: true
      },
      "application/jose": {
        source: "iana"
      },
      "application/jose+json": {
        source: "iana",
        compressible: true
      },
      "application/jrd+json": {
        source: "iana",
        compressible: true
      },
      "application/json": {
        source: "iana",
        charset: "UTF-8",
        compressible: true,
        extensions: ["json", "map"]
      },
      "application/json-patch+json": {
        source: "iana",
        compressible: true
      },
      "application/json-seq": {
        source: "iana"
      },
      "application/json5": {
        extensions: ["json5"]
      },
      "application/jsonml+json": {
        source: "apache",
        compressible: true,
        extensions: ["jsonml"]
      },
      "application/jwk+json": {
        source: "iana",
        compressible: true
      },
      "application/jwk-set+json": {
        source: "iana",
        compressible: true
      },
      "application/jwt": {
        source: "iana"
      },
      "application/kpml-request+xml": {
        source: "iana"
      },
      "application/kpml-response+xml": {
        source: "iana"
      },
      "application/ld+json": {
        source: "iana",
        compressible: true,
        extensions: ["jsonld"]
      },
      "application/lgr+xml": {
        source: "iana"
      },
      "application/link-format": {
        source: "iana"
      },
      "application/load-control+xml": {
        source: "iana"
      },
      "application/lost+xml": {
        source: "iana",
        extensions: ["lostxml"]
      },
      "application/lostsync+xml": {
        source: "iana"
      },
      "application/lxf": {
        source: "iana"
      },
      "application/mac-binhex40": {
        source: "iana",
        extensions: ["hqx"]
      },
      "application/mac-compactpro": {
        source: "apache",
        extensions: ["cpt"]
      },
      "application/macwriteii": {
        source: "iana"
      },
      "application/mads+xml": {
        source: "iana",
        extensions: ["mads"]
      },
      "application/manifest+json": {
        charset: "UTF-8",
        compressible: true,
        extensions: ["webmanifest"]
      },
      "application/marc": {
        source: "iana",
        extensions: ["mrc"]
      },
      "application/marcxml+xml": {
        source: "iana",
        extensions: ["mrcx"]
      },
      "application/mathematica": {
        source: "iana",
        extensions: ["ma", "nb", "mb"]
      },
      "application/mathml+xml": {
        source: "iana",
        extensions: ["mathml"]
      },
      "application/mathml-content+xml": {
        source: "iana"
      },
      "application/mathml-presentation+xml": {
        source: "iana"
      },
      "application/mbms-associated-procedure-description+xml": {
        source: "iana"
      },
      "application/mbms-deregister+xml": {
        source: "iana"
      },
      "application/mbms-envelope+xml": {
        source: "iana"
      },
      "application/mbms-msk+xml": {
        source: "iana"
      },
      "application/mbms-msk-response+xml": {
        source: "iana"
      },
      "application/mbms-protection-description+xml": {
        source: "iana"
      },
      "application/mbms-reception-report+xml": {
        source: "iana"
      },
      "application/mbms-register+xml": {
        source: "iana"
      },
      "application/mbms-register-response+xml": {
        source: "iana"
      },
      "application/mbms-schedule+xml": {
        source: "iana"
      },
      "application/mbms-user-service-description+xml": {
        source: "iana"
      },
      "application/mbox": {
        source: "iana",
        extensions: ["mbox"]
      },
      "application/media-policy-dataset+xml": {
        source: "iana"
      },
      "application/media_control+xml": {
        source: "iana"
      },
      "application/mediaservercontrol+xml": {
        source: "iana",
        extensions: ["mscml"]
      },
      "application/merge-patch+json": {
        source: "iana",
        compressible: true
      },
      "application/metalink+xml": {
        source: "apache",
        extensions: ["metalink"]
      },
      "application/metalink4+xml": {
        source: "iana",
        extensions: ["meta4"]
      },
      "application/mets+xml": {
        source: "iana",
        extensions: ["mets"]
      },
      "application/mf4": {
        source: "iana"
      },
      "application/mikey": {
        source: "iana"
      },
      "application/mmt-usd+xml": {
        source: "iana"
      },
      "application/mods+xml": {
        source: "iana",
        extensions: ["mods"]
      },
      "application/moss-keys": {
        source: "iana"
      },
      "application/moss-signature": {
        source: "iana"
      },
      "application/mosskey-data": {
        source: "iana"
      },
      "application/mosskey-request": {
        source: "iana"
      },
      "application/mp21": {
        source: "iana",
        extensions: ["m21", "mp21"]
      },
      "application/mp4": {
        source: "iana",
        extensions: ["mp4s", "m4p"]
      },
      "application/mpeg4-generic": {
        source: "iana"
      },
      "application/mpeg4-iod": {
        source: "iana"
      },
      "application/mpeg4-iod-xmt": {
        source: "iana"
      },
      "application/mrb-consumer+xml": {
        source: "iana"
      },
      "application/mrb-publish+xml": {
        source: "iana"
      },
      "application/msc-ivr+xml": {
        source: "iana"
      },
      "application/msc-mixer+xml": {
        source: "iana"
      },
      "application/msword": {
        source: "iana",
        compressible: false,
        extensions: ["doc", "dot"]
      },
      "application/mud+json": {
        source: "iana",
        compressible: true
      },
      "application/mxf": {
        source: "iana",
        extensions: ["mxf"]
      },
      "application/n-quads": {
        source: "iana"
      },
      "application/n-triples": {
        source: "iana"
      },
      "application/nasdata": {
        source: "iana"
      },
      "application/news-checkgroups": {
        source: "iana"
      },
      "application/news-groupinfo": {
        source: "iana"
      },
      "application/news-transmission": {
        source: "iana"
      },
      "application/nlsml+xml": {
        source: "iana"
      },
      "application/node": {
        source: "iana"
      },
      "application/nss": {
        source: "iana"
      },
      "application/ocsp-request": {
        source: "iana"
      },
      "application/ocsp-response": {
        source: "iana"
      },
      "application/octet-stream": {
        source: "iana",
        compressible: false,
        extensions: ["bin", "dms", "lrf", "mar", "so", "dist", "distz", "pkg", "bpk", "dump", "elc", "deploy", "exe", "dll", "deb", "dmg", "iso", "img", "msi", "msp", "msm", "buffer"]
      },
      "application/oda": {
        source: "iana",
        extensions: ["oda"]
      },
      "application/odx": {
        source: "iana"
      },
      "application/oebps-package+xml": {
        source: "iana",
        extensions: ["opf"]
      },
      "application/ogg": {
        source: "iana",
        compressible: false,
        extensions: ["ogx"]
      },
      "application/omdoc+xml": {
        source: "apache",
        extensions: ["omdoc"]
      },
      "application/onenote": {
        source: "apache",
        extensions: ["onetoc", "onetoc2", "onetmp", "onepkg"]
      },
      "application/oxps": {
        source: "iana",
        extensions: ["oxps"]
      },
      "application/p2p-overlay+xml": {
        source: "iana"
      },
      "application/parityfec": {
        source: "iana"
      },
      "application/passport": {
        source: "iana"
      },
      "application/patch-ops-error+xml": {
        source: "iana",
        extensions: ["xer"]
      },
      "application/pdf": {
        source: "iana",
        compressible: false,
        extensions: ["pdf"]
      },
      "application/pdx": {
        source: "iana"
      },
      "application/pgp-encrypted": {
        source: "iana",
        compressible: false,
        extensions: ["pgp"]
      },
      "application/pgp-keys": {
        source: "iana"
      },
      "application/pgp-signature": {
        source: "iana",
        extensions: ["asc", "sig"]
      },
      "application/pics-rules": {
        source: "apache",
        extensions: ["prf"]
      },
      "application/pidf+xml": {
        source: "iana"
      },
      "application/pidf-diff+xml": {
        source: "iana"
      },
      "application/pkcs10": {
        source: "iana",
        extensions: ["p10"]
      },
      "application/pkcs12": {
        source: "iana"
      },
      "application/pkcs7-mime": {
        source: "iana",
        extensions: ["p7m", "p7c"]
      },
      "application/pkcs7-signature": {
        source: "iana",
        extensions: ["p7s"]
      },
      "application/pkcs8": {
        source: "iana",
        extensions: ["p8"]
      },
      "application/pkcs8-encrypted": {
        source: "iana"
      },
      "application/pkix-attr-cert": {
        source: "iana",
        extensions: ["ac"]
      },
      "application/pkix-cert": {
        source: "iana",
        extensions: ["cer"]
      },
      "application/pkix-crl": {
        source: "iana",
        extensions: ["crl"]
      },
      "application/pkix-pkipath": {
        source: "iana",
        extensions: ["pkipath"]
      },
      "application/pkixcmp": {
        source: "iana",
        extensions: ["pki"]
      },
      "application/pls+xml": {
        source: "iana",
        extensions: ["pls"]
      },
      "application/poc-settings+xml": {
        source: "iana"
      },
      "application/postscript": {
        source: "iana",
        compressible: true,
        extensions: ["ai", "eps", "ps"]
      },
      "application/ppsp-tracker+json": {
        source: "iana",
        compressible: true
      },
      "application/problem+json": {
        source: "iana",
        compressible: true
      },
      "application/problem+xml": {
        source: "iana"
      },
      "application/provenance+xml": {
        source: "iana"
      },
      "application/prs.alvestrand.titrax-sheet": {
        source: "iana"
      },
      "application/prs.cww": {
        source: "iana",
        extensions: ["cww"]
      },
      "application/prs.hpub+zip": {
        source: "iana"
      },
      "application/prs.nprend": {
        source: "iana"
      },
      "application/prs.plucker": {
        source: "iana"
      },
      "application/prs.rdf-xml-crypt": {
        source: "iana"
      },
      "application/prs.xsf+xml": {
        source: "iana"
      },
      "application/pskc+xml": {
        source: "iana",
        extensions: ["pskcxml"]
      },
      "application/qsig": {
        source: "iana"
      },
      "application/raml+yaml": {
        compressible: true,
        extensions: ["raml"]
      },
      "application/raptorfec": {
        source: "iana"
      },
      "application/rdap+json": {
        source: "iana",
        compressible: true
      },
      "application/rdf+xml": {
        source: "iana",
        compressible: true,
        extensions: ["rdf"]
      },
      "application/reginfo+xml": {
        source: "iana",
        extensions: ["rif"]
      },
      "application/relax-ng-compact-syntax": {
        source: "iana",
        extensions: ["rnc"]
      },
      "application/remote-printing": {
        source: "iana"
      },
      "application/reputon+json": {
        source: "iana",
        compressible: true
      },
      "application/resource-lists+xml": {
        source: "iana",
        extensions: ["rl"]
      },
      "application/resource-lists-diff+xml": {
        source: "iana",
        extensions: ["rld"]
      },
      "application/rfc+xml": {
        source: "iana"
      },
      "application/riscos": {
        source: "iana"
      },
      "application/rlmi+xml": {
        source: "iana"
      },
      "application/rls-services+xml": {
        source: "iana",
        extensions: ["rs"]
      },
      "application/route-apd+xml": {
        source: "iana"
      },
      "application/route-s-tsid+xml": {
        source: "iana"
      },
      "application/route-usd+xml": {
        source: "iana"
      },
      "application/rpki-ghostbusters": {
        source: "iana",
        extensions: ["gbr"]
      },
      "application/rpki-manifest": {
        source: "iana",
        extensions: ["mft"]
      },
      "application/rpki-publication": {
        source: "iana"
      },
      "application/rpki-roa": {
        source: "iana",
        extensions: ["roa"]
      },
      "application/rpki-updown": {
        source: "iana"
      },
      "application/rsd+xml": {
        source: "apache",
        extensions: ["rsd"]
      },
      "application/rss+xml": {
        source: "apache",
        compressible: true,
        extensions: ["rss"]
      },
      "application/rtf": {
        source: "iana",
        compressible: true,
        extensions: ["rtf"]
      },
      "application/rtploopback": {
        source: "iana"
      },
      "application/rtx": {
        source: "iana"
      },
      "application/samlassertion+xml": {
        source: "iana"
      },
      "application/samlmetadata+xml": {
        source: "iana"
      },
      "application/sbml+xml": {
        source: "iana",
        extensions: ["sbml"]
      },
      "application/scaip+xml": {
        source: "iana"
      },
      "application/scim+json": {
        source: "iana",
        compressible: true
      },
      "application/scvp-cv-request": {
        source: "iana",
        extensions: ["scq"]
      },
      "application/scvp-cv-response": {
        source: "iana",
        extensions: ["scs"]
      },
      "application/scvp-vp-request": {
        source: "iana",
        extensions: ["spq"]
      },
      "application/scvp-vp-response": {
        source: "iana",
        extensions: ["spp"]
      },
      "application/sdp": {
        source: "iana",
        extensions: ["sdp"]
      },
      "application/sep+xml": {
        source: "iana"
      },
      "application/sep-exi": {
        source: "iana"
      },
      "application/session-info": {
        source: "iana"
      },
      "application/set-payment": {
        source: "iana"
      },
      "application/set-payment-initiation": {
        source: "iana",
        extensions: ["setpay"]
      },
      "application/set-registration": {
        source: "iana"
      },
      "application/set-registration-initiation": {
        source: "iana",
        extensions: ["setreg"]
      },
      "application/sgml": {
        source: "iana"
      },
      "application/sgml-open-catalog": {
        source: "iana"
      },
      "application/shf+xml": {
        source: "iana",
        extensions: ["shf"]
      },
      "application/sieve": {
        source: "iana"
      },
      "application/simple-filter+xml": {
        source: "iana"
      },
      "application/simple-message-summary": {
        source: "iana"
      },
      "application/simplesymbolcontainer": {
        source: "iana"
      },
      "application/slate": {
        source: "iana"
      },
      "application/smil": {
        source: "iana"
      },
      "application/smil+xml": {
        source: "iana",
        extensions: ["smi", "smil"]
      },
      "application/smpte336m": {
        source: "iana"
      },
      "application/soap+fastinfoset": {
        source: "iana"
      },
      "application/soap+xml": {
        source: "iana",
        compressible: true
      },
      "application/sparql-query": {
        source: "iana",
        extensions: ["rq"]
      },
      "application/sparql-results+xml": {
        source: "iana",
        extensions: ["srx"]
      },
      "application/spirits-event+xml": {
        source: "iana"
      },
      "application/sql": {
        source: "iana"
      },
      "application/srgs": {
        source: "iana",
        extensions: ["gram"]
      },
      "application/srgs+xml": {
        source: "iana",
        extensions: ["grxml"]
      },
      "application/sru+xml": {
        source: "iana",
        extensions: ["sru"]
      },
      "application/ssdl+xml": {
        source: "apache",
        extensions: ["ssdl"]
      },
      "application/ssml+xml": {
        source: "iana",
        extensions: ["ssml"]
      },
      "application/tamp-apex-update": {
        source: "iana"
      },
      "application/tamp-apex-update-confirm": {
        source: "iana"
      },
      "application/tamp-community-update": {
        source: "iana"
      },
      "application/tamp-community-update-confirm": {
        source: "iana"
      },
      "application/tamp-error": {
        source: "iana"
      },
      "application/tamp-sequence-adjust": {
        source: "iana"
      },
      "application/tamp-sequence-adjust-confirm": {
        source: "iana"
      },
      "application/tamp-status-query": {
        source: "iana"
      },
      "application/tamp-status-response": {
        source: "iana"
      },
      "application/tamp-update": {
        source: "iana"
      },
      "application/tamp-update-confirm": {
        source: "iana"
      },
      "application/tar": {
        compressible: true
      },
      "application/tei+xml": {
        source: "iana",
        extensions: ["tei", "teicorpus"]
      },
      "application/thraud+xml": {
        source: "iana",
        extensions: ["tfi"]
      },
      "application/timestamp-query": {
        source: "iana"
      },
      "application/timestamp-reply": {
        source: "iana"
      },
      "application/timestamped-data": {
        source: "iana",
        extensions: ["tsd"]
      },
      "application/tnauthlist": {
        source: "iana"
      },
      "application/trig": {
        source: "iana"
      },
      "application/ttml+xml": {
        source: "iana"
      },
      "application/tve-trigger": {
        source: "iana"
      },
      "application/ulpfec": {
        source: "iana"
      },
      "application/urc-grpsheet+xml": {
        source: "iana"
      },
      "application/urc-ressheet+xml": {
        source: "iana"
      },
      "application/urc-targetdesc+xml": {
        source: "iana"
      },
      "application/urc-uisocketdesc+xml": {
        source: "iana"
      },
      "application/vcard+json": {
        source: "iana",
        compressible: true
      },
      "application/vcard+xml": {
        source: "iana"
      },
      "application/vemmi": {
        source: "iana"
      },
      "application/vividence.scriptfile": {
        source: "apache"
      },
      "application/vnd.1000minds.decision-model+xml": {
        source: "iana"
      },
      "application/vnd.3gpp-prose+xml": {
        source: "iana"
      },
      "application/vnd.3gpp-prose-pc3ch+xml": {
        source: "iana"
      },
      "application/vnd.3gpp-v2x-local-service-information": {
        source: "iana"
      },
      "application/vnd.3gpp.access-transfer-events+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.bsf+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.gmop+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mcptt-affiliation-command+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mcptt-floor-request+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mcptt-info+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mcptt-location-info+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mcptt-mbms-usage-info+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mcptt-signed+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.mid-call+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.pic-bw-large": {
        source: "iana",
        extensions: ["plb"]
      },
      "application/vnd.3gpp.pic-bw-small": {
        source: "iana",
        extensions: ["psb"]
      },
      "application/vnd.3gpp.pic-bw-var": {
        source: "iana",
        extensions: ["pvb"]
      },
      "application/vnd.3gpp.sms": {
        source: "iana"
      },
      "application/vnd.3gpp.sms+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.srvcc-ext+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.srvcc-info+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.state-and-event-info+xml": {
        source: "iana"
      },
      "application/vnd.3gpp.ussd+xml": {
        source: "iana"
      },
      "application/vnd.3gpp2.bcmcsinfo+xml": {
        source: "iana"
      },
      "application/vnd.3gpp2.sms": {
        source: "iana"
      },
      "application/vnd.3gpp2.tcap": {
        source: "iana",
        extensions: ["tcap"]
      },
      "application/vnd.3lightssoftware.imagescal": {
        source: "iana"
      },
      "application/vnd.3m.post-it-notes": {
        source: "iana",
        extensions: ["pwn"]
      },
      "application/vnd.accpac.simply.aso": {
        source: "iana",
        extensions: ["aso"]
      },
      "application/vnd.accpac.simply.imp": {
        source: "iana",
        extensions: ["imp"]
      },
      "application/vnd.acucobol": {
        source: "iana",
        extensions: ["acu"]
      },
      "application/vnd.acucorp": {
        source: "iana",
        extensions: ["atc", "acutc"]
      },
      "application/vnd.adobe.air-application-installer-package+zip": {
        source: "apache",
        extensions: ["air"]
      },
      "application/vnd.adobe.flash.movie": {
        source: "iana"
      },
      "application/vnd.adobe.formscentral.fcdt": {
        source: "iana",
        extensions: ["fcdt"]
      },
      "application/vnd.adobe.fxp": {
        source: "iana",
        extensions: ["fxp", "fxpl"]
      },
      "application/vnd.adobe.partial-upload": {
        source: "iana"
      },
      "application/vnd.adobe.xdp+xml": {
        source: "iana",
        extensions: ["xdp"]
      },
      "application/vnd.adobe.xfdf": {
        source: "iana",
        extensions: ["xfdf"]
      },
      "application/vnd.aether.imp": {
        source: "iana"
      },
      "application/vnd.ah-barcode": {
        source: "iana"
      },
      "application/vnd.ahead.space": {
        source: "iana",
        extensions: ["ahead"]
      },
      "application/vnd.airzip.filesecure.azf": {
        source: "iana",
        extensions: ["azf"]
      },
      "application/vnd.airzip.filesecure.azs": {
        source: "iana",
        extensions: ["azs"]
      },
      "application/vnd.amadeus+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.amazon.ebook": {
        source: "apache",
        extensions: ["azw"]
      },
      "application/vnd.amazon.mobi8-ebook": {
        source: "iana"
      },
      "application/vnd.americandynamics.acc": {
        source: "iana",
        extensions: ["acc"]
      },
      "application/vnd.amiga.ami": {
        source: "iana",
        extensions: ["ami"]
      },
      "application/vnd.amundsen.maze+xml": {
        source: "iana"
      },
      "application/vnd.android.package-archive": {
        source: "apache",
        compressible: false,
        extensions: ["apk"]
      },
      "application/vnd.anki": {
        source: "iana"
      },
      "application/vnd.anser-web-certificate-issue-initiation": {
        source: "iana",
        extensions: ["cii"]
      },
      "application/vnd.anser-web-funds-transfer-initiation": {
        source: "apache",
        extensions: ["fti"]
      },
      "application/vnd.antix.game-component": {
        source: "iana",
        extensions: ["atx"]
      },
      "application/vnd.apache.thrift.binary": {
        source: "iana"
      },
      "application/vnd.apache.thrift.compact": {
        source: "iana"
      },
      "application/vnd.apache.thrift.json": {
        source: "iana"
      },
      "application/vnd.api+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.apothekende.reservation+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.apple.installer+xml": {
        source: "iana",
        extensions: ["mpkg"]
      },
      "application/vnd.apple.mpegurl": {
        source: "iana",
        extensions: ["m3u8"]
      },
      "application/vnd.apple.pkpass": {
        compressible: false,
        extensions: ["pkpass"]
      },
      "application/vnd.arastra.swi": {
        source: "iana"
      },
      "application/vnd.aristanetworks.swi": {
        source: "iana",
        extensions: ["swi"]
      },
      "application/vnd.artsquare": {
        source: "iana"
      },
      "application/vnd.astraea-software.iota": {
        source: "iana",
        extensions: ["iota"]
      },
      "application/vnd.audiograph": {
        source: "iana",
        extensions: ["aep"]
      },
      "application/vnd.autopackage": {
        source: "iana"
      },
      "application/vnd.avalon+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.avistar+xml": {
        source: "iana"
      },
      "application/vnd.balsamiq.bmml+xml": {
        source: "iana"
      },
      "application/vnd.balsamiq.bmpr": {
        source: "iana"
      },
      "application/vnd.bbf.usp.msg": {
        source: "iana"
      },
      "application/vnd.bbf.usp.msg+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.bekitzur-stech+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.bint.med-content": {
        source: "iana"
      },
      "application/vnd.biopax.rdf+xml": {
        source: "iana"
      },
      "application/vnd.blink-idb-value-wrapper": {
        source: "iana"
      },
      "application/vnd.blueice.multipass": {
        source: "iana",
        extensions: ["mpm"]
      },
      "application/vnd.bluetooth.ep.oob": {
        source: "iana"
      },
      "application/vnd.bluetooth.le.oob": {
        source: "iana"
      },
      "application/vnd.bmi": {
        source: "iana",
        extensions: ["bmi"]
      },
      "application/vnd.businessobjects": {
        source: "iana",
        extensions: ["rep"]
      },
      "application/vnd.cab-jscript": {
        source: "iana"
      },
      "application/vnd.canon-cpdl": {
        source: "iana"
      },
      "application/vnd.canon-lips": {
        source: "iana"
      },
      "application/vnd.capasystems-pg+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.cendio.thinlinc.clientconf": {
        source: "iana"
      },
      "application/vnd.century-systems.tcp_stream": {
        source: "iana"
      },
      "application/vnd.chemdraw+xml": {
        source: "iana",
        extensions: ["cdxml"]
      },
      "application/vnd.chess-pgn": {
        source: "iana"
      },
      "application/vnd.chipnuts.karaoke-mmd": {
        source: "iana",
        extensions: ["mmd"]
      },
      "application/vnd.cinderella": {
        source: "iana",
        extensions: ["cdy"]
      },
      "application/vnd.cirpack.isdn-ext": {
        source: "iana"
      },
      "application/vnd.citationstyles.style+xml": {
        source: "iana"
      },
      "application/vnd.claymore": {
        source: "iana",
        extensions: ["cla"]
      },
      "application/vnd.cloanto.rp9": {
        source: "iana",
        extensions: ["rp9"]
      },
      "application/vnd.clonk.c4group": {
        source: "iana",
        extensions: ["c4g", "c4d", "c4f", "c4p", "c4u"]
      },
      "application/vnd.cluetrust.cartomobile-config": {
        source: "iana",
        extensions: ["c11amc"]
      },
      "application/vnd.cluetrust.cartomobile-config-pkg": {
        source: "iana",
        extensions: ["c11amz"]
      },
      "application/vnd.coffeescript": {
        source: "iana"
      },
      "application/vnd.collabio.xodocuments.document": {
        source: "iana"
      },
      "application/vnd.collabio.xodocuments.document-template": {
        source: "iana"
      },
      "application/vnd.collabio.xodocuments.presentation": {
        source: "iana"
      },
      "application/vnd.collabio.xodocuments.presentation-template": {
        source: "iana"
      },
      "application/vnd.collabio.xodocuments.spreadsheet": {
        source: "iana"
      },
      "application/vnd.collabio.xodocuments.spreadsheet-template": {
        source: "iana"
      },
      "application/vnd.collection+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.collection.doc+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.collection.next+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.comicbook+zip": {
        source: "iana"
      },
      "application/vnd.comicbook-rar": {
        source: "iana"
      },
      "application/vnd.commerce-battelle": {
        source: "iana"
      },
      "application/vnd.commonspace": {
        source: "iana",
        extensions: ["csp"]
      },
      "application/vnd.contact.cmsg": {
        source: "iana",
        extensions: ["cdbcmsg"]
      },
      "application/vnd.coreos.ignition+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.cosmocaller": {
        source: "iana",
        extensions: ["cmc"]
      },
      "application/vnd.crick.clicker": {
        source: "iana",
        extensions: ["clkx"]
      },
      "application/vnd.crick.clicker.keyboard": {
        source: "iana",
        extensions: ["clkk"]
      },
      "application/vnd.crick.clicker.palette": {
        source: "iana",
        extensions: ["clkp"]
      },
      "application/vnd.crick.clicker.template": {
        source: "iana",
        extensions: ["clkt"]
      },
      "application/vnd.crick.clicker.wordbank": {
        source: "iana",
        extensions: ["clkw"]
      },
      "application/vnd.criticaltools.wbs+xml": {
        source: "iana",
        extensions: ["wbs"]
      },
      "application/vnd.ctc-posml": {
        source: "iana",
        extensions: ["pml"]
      },
      "application/vnd.ctct.ws+xml": {
        source: "iana"
      },
      "application/vnd.cups-pdf": {
        source: "iana"
      },
      "application/vnd.cups-postscript": {
        source: "iana"
      },
      "application/vnd.cups-ppd": {
        source: "iana",
        extensions: ["ppd"]
      },
      "application/vnd.cups-raster": {
        source: "iana"
      },
      "application/vnd.cups-raw": {
        source: "iana"
      },
      "application/vnd.curl": {
        source: "iana"
      },
      "application/vnd.curl.car": {
        source: "apache",
        extensions: ["car"]
      },
      "application/vnd.curl.pcurl": {
        source: "apache",
        extensions: ["pcurl"]
      },
      "application/vnd.cyan.dean.root+xml": {
        source: "iana"
      },
      "application/vnd.cybank": {
        source: "iana"
      },
      "application/vnd.d2l.coursepackage1p0+zip": {
        source: "iana"
      },
      "application/vnd.dart": {
        source: "iana",
        compressible: true,
        extensions: ["dart"]
      },
      "application/vnd.data-vision.rdz": {
        source: "iana",
        extensions: ["rdz"]
      },
      "application/vnd.datapackage+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.dataresource+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.debian.binary-package": {
        source: "iana"
      },
      "application/vnd.dece.data": {
        source: "iana",
        extensions: ["uvf", "uvvf", "uvd", "uvvd"]
      },
      "application/vnd.dece.ttml+xml": {
        source: "iana",
        extensions: ["uvt", "uvvt"]
      },
      "application/vnd.dece.unspecified": {
        source: "iana",
        extensions: ["uvx", "uvvx"]
      },
      "application/vnd.dece.zip": {
        source: "iana",
        extensions: ["uvz", "uvvz"]
      },
      "application/vnd.denovo.fcselayout-link": {
        source: "iana",
        extensions: ["fe_launch"]
      },
      "application/vnd.desmume-movie": {
        source: "iana"
      },
      "application/vnd.desmume.movie": {
        source: "apache"
      },
      "application/vnd.dir-bi.plate-dl-nosuffix": {
        source: "iana"
      },
      "application/vnd.dm.delegation+xml": {
        source: "iana"
      },
      "application/vnd.dna": {
        source: "iana",
        extensions: ["dna"]
      },
      "application/vnd.document+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.dolby.mlp": {
        source: "apache",
        extensions: ["mlp"]
      },
      "application/vnd.dolby.mobile.1": {
        source: "iana"
      },
      "application/vnd.dolby.mobile.2": {
        source: "iana"
      },
      "application/vnd.doremir.scorecloud-binary-document": {
        source: "iana"
      },
      "application/vnd.dpgraph": {
        source: "iana",
        extensions: ["dpg"]
      },
      "application/vnd.dreamfactory": {
        source: "iana",
        extensions: ["dfac"]
      },
      "application/vnd.drive+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.ds-keypoint": {
        source: "apache",
        extensions: ["kpxx"]
      },
      "application/vnd.dtg.local": {
        source: "iana"
      },
      "application/vnd.dtg.local.flash": {
        source: "iana"
      },
      "application/vnd.dtg.local.html": {
        source: "iana"
      },
      "application/vnd.dvb.ait": {
        source: "iana",
        extensions: ["ait"]
      },
      "application/vnd.dvb.dvbj": {
        source: "iana"
      },
      "application/vnd.dvb.esgcontainer": {
        source: "iana"
      },
      "application/vnd.dvb.ipdcdftnotifaccess": {
        source: "iana"
      },
      "application/vnd.dvb.ipdcesgaccess": {
        source: "iana"
      },
      "application/vnd.dvb.ipdcesgaccess2": {
        source: "iana"
      },
      "application/vnd.dvb.ipdcesgpdd": {
        source: "iana"
      },
      "application/vnd.dvb.ipdcroaming": {
        source: "iana"
      },
      "application/vnd.dvb.iptv.alfec-base": {
        source: "iana"
      },
      "application/vnd.dvb.iptv.alfec-enhancement": {
        source: "iana"
      },
      "application/vnd.dvb.notif-aggregate-root+xml": {
        source: "iana"
      },
      "application/vnd.dvb.notif-container+xml": {
        source: "iana"
      },
      "application/vnd.dvb.notif-generic+xml": {
        source: "iana"
      },
      "application/vnd.dvb.notif-ia-msglist+xml": {
        source: "iana"
      },
      "application/vnd.dvb.notif-ia-registration-request+xml": {
        source: "iana"
      },
      "application/vnd.dvb.notif-ia-registration-response+xml": {
        source: "iana"
      },
      "application/vnd.dvb.notif-init+xml": {
        source: "iana"
      },
      "application/vnd.dvb.pfr": {
        source: "iana"
      },
      "application/vnd.dvb.service": {
        source: "iana",
        extensions: ["svc"]
      },
      "application/vnd.dxr": {
        source: "iana"
      },
      "application/vnd.dynageo": {
        source: "iana",
        extensions: ["geo"]
      },
      "application/vnd.dzr": {
        source: "iana"
      },
      "application/vnd.easykaraoke.cdgdownload": {
        source: "iana"
      },
      "application/vnd.ecdis-update": {
        source: "iana"
      },
      "application/vnd.ecip.rlp": {
        source: "iana"
      },
      "application/vnd.ecowin.chart": {
        source: "iana",
        extensions: ["mag"]
      },
      "application/vnd.ecowin.filerequest": {
        source: "iana"
      },
      "application/vnd.ecowin.fileupdate": {
        source: "iana"
      },
      "application/vnd.ecowin.series": {
        source: "iana"
      },
      "application/vnd.ecowin.seriesrequest": {
        source: "iana"
      },
      "application/vnd.ecowin.seriesupdate": {
        source: "iana"
      },
      "application/vnd.efi.img": {
        source: "iana"
      },
      "application/vnd.efi.iso": {
        source: "iana"
      },
      "application/vnd.emclient.accessrequest+xml": {
        source: "iana"
      },
      "application/vnd.enliven": {
        source: "iana",
        extensions: ["nml"]
      },
      "application/vnd.enphase.envoy": {
        source: "iana"
      },
      "application/vnd.eprints.data+xml": {
        source: "iana"
      },
      "application/vnd.epson.esf": {
        source: "iana",
        extensions: ["esf"]
      },
      "application/vnd.epson.msf": {
        source: "iana",
        extensions: ["msf"]
      },
      "application/vnd.epson.quickanime": {
        source: "iana",
        extensions: ["qam"]
      },
      "application/vnd.epson.salt": {
        source: "iana",
        extensions: ["slt"]
      },
      "application/vnd.epson.ssf": {
        source: "iana",
        extensions: ["ssf"]
      },
      "application/vnd.ericsson.quickcall": {
        source: "iana"
      },
      "application/vnd.espass-espass+zip": {
        source: "iana"
      },
      "application/vnd.eszigno3+xml": {
        source: "iana",
        extensions: ["es3", "et3"]
      },
      "application/vnd.etsi.aoc+xml": {
        source: "iana"
      },
      "application/vnd.etsi.asic-e+zip": {
        source: "iana"
      },
      "application/vnd.etsi.asic-s+zip": {
        source: "iana"
      },
      "application/vnd.etsi.cug+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvcommand+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvdiscovery+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvprofile+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvsad-bc+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvsad-cod+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvsad-npvr+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvservice+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvsync+xml": {
        source: "iana"
      },
      "application/vnd.etsi.iptvueprofile+xml": {
        source: "iana"
      },
      "application/vnd.etsi.mcid+xml": {
        source: "iana"
      },
      "application/vnd.etsi.mheg5": {
        source: "iana"
      },
      "application/vnd.etsi.overload-control-policy-dataset+xml": {
        source: "iana"
      },
      "application/vnd.etsi.pstn+xml": {
        source: "iana"
      },
      "application/vnd.etsi.sci+xml": {
        source: "iana"
      },
      "application/vnd.etsi.simservs+xml": {
        source: "iana"
      },
      "application/vnd.etsi.timestamp-token": {
        source: "iana"
      },
      "application/vnd.etsi.tsl+xml": {
        source: "iana"
      },
      "application/vnd.etsi.tsl.der": {
        source: "iana"
      },
      "application/vnd.eudora.data": {
        source: "iana"
      },
      "application/vnd.evolv.ecig.profile": {
        source: "iana"
      },
      "application/vnd.evolv.ecig.settings": {
        source: "iana"
      },
      "application/vnd.evolv.ecig.theme": {
        source: "iana"
      },
      "application/vnd.ezpix-album": {
        source: "iana",
        extensions: ["ez2"]
      },
      "application/vnd.ezpix-package": {
        source: "iana",
        extensions: ["ez3"]
      },
      "application/vnd.f-secure.mobile": {
        source: "iana"
      },
      "application/vnd.fastcopy-disk-image": {
        source: "iana"
      },
      "application/vnd.fdf": {
        source: "iana",
        extensions: ["fdf"]
      },
      "application/vnd.fdsn.mseed": {
        source: "iana",
        extensions: ["mseed"]
      },
      "application/vnd.fdsn.seed": {
        source: "iana",
        extensions: ["seed", "dataless"]
      },
      "application/vnd.ffsns": {
        source: "iana"
      },
      "application/vnd.filmit.zfc": {
        source: "iana"
      },
      "application/vnd.fints": {
        source: "iana"
      },
      "application/vnd.firemonkeys.cloudcell": {
        source: "iana"
      },
      "application/vnd.flographit": {
        source: "iana",
        extensions: ["gph"]
      },
      "application/vnd.fluxtime.clip": {
        source: "iana",
        extensions: ["ftc"]
      },
      "application/vnd.font-fontforge-sfd": {
        source: "iana"
      },
      "application/vnd.framemaker": {
        source: "iana",
        extensions: ["fm", "frame", "maker", "book"]
      },
      "application/vnd.frogans.fnc": {
        source: "iana",
        extensions: ["fnc"]
      },
      "application/vnd.frogans.ltf": {
        source: "iana",
        extensions: ["ltf"]
      },
      "application/vnd.fsc.weblaunch": {
        source: "iana",
        extensions: ["fsc"]
      },
      "application/vnd.fujitsu.oasys": {
        source: "iana",
        extensions: ["oas"]
      },
      "application/vnd.fujitsu.oasys2": {
        source: "iana",
        extensions: ["oa2"]
      },
      "application/vnd.fujitsu.oasys3": {
        source: "iana",
        extensions: ["oa3"]
      },
      "application/vnd.fujitsu.oasysgp": {
        source: "iana",
        extensions: ["fg5"]
      },
      "application/vnd.fujitsu.oasysprs": {
        source: "iana",
        extensions: ["bh2"]
      },
      "application/vnd.fujixerox.art-ex": {
        source: "iana"
      },
      "application/vnd.fujixerox.art4": {
        source: "iana"
      },
      "application/vnd.fujixerox.ddd": {
        source: "iana",
        extensions: ["ddd"]
      },
      "application/vnd.fujixerox.docuworks": {
        source: "iana",
        extensions: ["xdw"]
      },
      "application/vnd.fujixerox.docuworks.binder": {
        source: "iana",
        extensions: ["xbd"]
      },
      "application/vnd.fujixerox.docuworks.container": {
        source: "iana"
      },
      "application/vnd.fujixerox.hbpl": {
        source: "iana"
      },
      "application/vnd.fut-misnet": {
        source: "iana"
      },
      "application/vnd.fuzzysheet": {
        source: "iana",
        extensions: ["fzs"]
      },
      "application/vnd.genomatix.tuxedo": {
        source: "iana",
        extensions: ["txd"]
      },
      "application/vnd.geo+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.geocube+xml": {
        source: "iana"
      },
      "application/vnd.geogebra.file": {
        source: "iana",
        extensions: ["ggb"]
      },
      "application/vnd.geogebra.tool": {
        source: "iana",
        extensions: ["ggt"]
      },
      "application/vnd.geometry-explorer": {
        source: "iana",
        extensions: ["gex", "gre"]
      },
      "application/vnd.geonext": {
        source: "iana",
        extensions: ["gxt"]
      },
      "application/vnd.geoplan": {
        source: "iana",
        extensions: ["g2w"]
      },
      "application/vnd.geospace": {
        source: "iana",
        extensions: ["g3w"]
      },
      "application/vnd.gerber": {
        source: "iana"
      },
      "application/vnd.globalplatform.card-content-mgt": {
        source: "iana"
      },
      "application/vnd.globalplatform.card-content-mgt-response": {
        source: "iana"
      },
      "application/vnd.gmx": {
        source: "iana",
        extensions: ["gmx"]
      },
      "application/vnd.google-apps.document": {
        compressible: false,
        extensions: ["gdoc"]
      },
      "application/vnd.google-apps.presentation": {
        compressible: false,
        extensions: ["gslides"]
      },
      "application/vnd.google-apps.spreadsheet": {
        compressible: false,
        extensions: ["gsheet"]
      },
      "application/vnd.google-earth.kml+xml": {
        source: "iana",
        compressible: true,
        extensions: ["kml"]
      },
      "application/vnd.google-earth.kmz": {
        source: "iana",
        compressible: false,
        extensions: ["kmz"]
      },
      "application/vnd.gov.sk.e-form+xml": {
        source: "iana"
      },
      "application/vnd.gov.sk.e-form+zip": {
        source: "iana"
      },
      "application/vnd.gov.sk.xmldatacontainer+xml": {
        source: "iana"
      },
      "application/vnd.grafeq": {
        source: "iana",
        extensions: ["gqf", "gqs"]
      },
      "application/vnd.gridmp": {
        source: "iana"
      },
      "application/vnd.groove-account": {
        source: "iana",
        extensions: ["gac"]
      },
      "application/vnd.groove-help": {
        source: "iana",
        extensions: ["ghf"]
      },
      "application/vnd.groove-identity-message": {
        source: "iana",
        extensions: ["gim"]
      },
      "application/vnd.groove-injector": {
        source: "iana",
        extensions: ["grv"]
      },
      "application/vnd.groove-tool-message": {
        source: "iana",
        extensions: ["gtm"]
      },
      "application/vnd.groove-tool-template": {
        source: "iana",
        extensions: ["tpl"]
      },
      "application/vnd.groove-vcard": {
        source: "iana",
        extensions: ["vcg"]
      },
      "application/vnd.hal+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.hal+xml": {
        source: "iana",
        extensions: ["hal"]
      },
      "application/vnd.handheld-entertainment+xml": {
        source: "iana",
        extensions: ["zmm"]
      },
      "application/vnd.hbci": {
        source: "iana",
        extensions: ["hbci"]
      },
      "application/vnd.hc+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.hcl-bireports": {
        source: "iana"
      },
      "application/vnd.hdt": {
        source: "iana"
      },
      "application/vnd.heroku+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.hhe.lesson-player": {
        source: "iana",
        extensions: ["les"]
      },
      "application/vnd.hp-hpgl": {
        source: "iana",
        extensions: ["hpgl"]
      },
      "application/vnd.hp-hpid": {
        source: "iana",
        extensions: ["hpid"]
      },
      "application/vnd.hp-hps": {
        source: "iana",
        extensions: ["hps"]
      },
      "application/vnd.hp-jlyt": {
        source: "iana",
        extensions: ["jlt"]
      },
      "application/vnd.hp-pcl": {
        source: "iana",
        extensions: ["pcl"]
      },
      "application/vnd.hp-pclxl": {
        source: "iana",
        extensions: ["pclxl"]
      },
      "application/vnd.httphone": {
        source: "iana"
      },
      "application/vnd.hydrostatix.sof-data": {
        source: "iana",
        extensions: ["sfd-hdstx"]
      },
      "application/vnd.hyper-item+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.hyperdrive+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.hzn-3d-crossword": {
        source: "iana"
      },
      "application/vnd.ibm.afplinedata": {
        source: "iana"
      },
      "application/vnd.ibm.electronic-media": {
        source: "iana"
      },
      "application/vnd.ibm.minipay": {
        source: "iana",
        extensions: ["mpy"]
      },
      "application/vnd.ibm.modcap": {
        source: "iana",
        extensions: ["afp", "listafp", "list3820"]
      },
      "application/vnd.ibm.rights-management": {
        source: "iana",
        extensions: ["irm"]
      },
      "application/vnd.ibm.secure-container": {
        source: "iana",
        extensions: ["sc"]
      },
      "application/vnd.iccprofile": {
        source: "iana",
        extensions: ["icc", "icm"]
      },
      "application/vnd.ieee.1905": {
        source: "iana"
      },
      "application/vnd.igloader": {
        source: "iana",
        extensions: ["igl"]
      },
      "application/vnd.imagemeter.folder+zip": {
        source: "iana"
      },
      "application/vnd.imagemeter.image+zip": {
        source: "iana"
      },
      "application/vnd.immervision-ivp": {
        source: "iana",
        extensions: ["ivp"]
      },
      "application/vnd.immervision-ivu": {
        source: "iana",
        extensions: ["ivu"]
      },
      "application/vnd.ims.imsccv1p1": {
        source: "iana"
      },
      "application/vnd.ims.imsccv1p2": {
        source: "iana"
      },
      "application/vnd.ims.imsccv1p3": {
        source: "iana"
      },
      "application/vnd.ims.lis.v2.result+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.ims.lti.v2.toolconsumerprofile+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.ims.lti.v2.toolproxy+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.ims.lti.v2.toolproxy.id+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.ims.lti.v2.toolsettings+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.ims.lti.v2.toolsettings.simple+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.informedcontrol.rms+xml": {
        source: "iana"
      },
      "application/vnd.informix-visionary": {
        source: "iana"
      },
      "application/vnd.infotech.project": {
        source: "iana"
      },
      "application/vnd.infotech.project+xml": {
        source: "iana"
      },
      "application/vnd.innopath.wamp.notification": {
        source: "iana"
      },
      "application/vnd.insors.igm": {
        source: "iana",
        extensions: ["igm"]
      },
      "application/vnd.intercon.formnet": {
        source: "iana",
        extensions: ["xpw", "xpx"]
      },
      "application/vnd.intergeo": {
        source: "iana",
        extensions: ["i2g"]
      },
      "application/vnd.intertrust.digibox": {
        source: "iana"
      },
      "application/vnd.intertrust.nncp": {
        source: "iana"
      },
      "application/vnd.intu.qbo": {
        source: "iana",
        extensions: ["qbo"]
      },
      "application/vnd.intu.qfx": {
        source: "iana",
        extensions: ["qfx"]
      },
      "application/vnd.iptc.g2.catalogitem+xml": {
        source: "iana"
      },
      "application/vnd.iptc.g2.conceptitem+xml": {
        source: "iana"
      },
      "application/vnd.iptc.g2.knowledgeitem+xml": {
        source: "iana"
      },
      "application/vnd.iptc.g2.newsitem+xml": {
        source: "iana"
      },
      "application/vnd.iptc.g2.newsmessage+xml": {
        source: "iana"
      },
      "application/vnd.iptc.g2.packageitem+xml": {
        source: "iana"
      },
      "application/vnd.iptc.g2.planningitem+xml": {
        source: "iana"
      },
      "application/vnd.ipunplugged.rcprofile": {
        source: "iana",
        extensions: ["rcprofile"]
      },
      "application/vnd.irepository.package+xml": {
        source: "iana",
        extensions: ["irp"]
      },
      "application/vnd.is-xpr": {
        source: "iana",
        extensions: ["xpr"]
      },
      "application/vnd.isac.fcs": {
        source: "iana",
        extensions: ["fcs"]
      },
      "application/vnd.jam": {
        source: "iana",
        extensions: ["jam"]
      },
      "application/vnd.japannet-directory-service": {
        source: "iana"
      },
      "application/vnd.japannet-jpnstore-wakeup": {
        source: "iana"
      },
      "application/vnd.japannet-payment-wakeup": {
        source: "iana"
      },
      "application/vnd.japannet-registration": {
        source: "iana"
      },
      "application/vnd.japannet-registration-wakeup": {
        source: "iana"
      },
      "application/vnd.japannet-setstore-wakeup": {
        source: "iana"
      },
      "application/vnd.japannet-verification": {
        source: "iana"
      },
      "application/vnd.japannet-verification-wakeup": {
        source: "iana"
      },
      "application/vnd.jcp.javame.midlet-rms": {
        source: "iana",
        extensions: ["rms"]
      },
      "application/vnd.jisp": {
        source: "iana",
        extensions: ["jisp"]
      },
      "application/vnd.joost.joda-archive": {
        source: "iana",
        extensions: ["joda"]
      },
      "application/vnd.jsk.isdn-ngn": {
        source: "iana"
      },
      "application/vnd.kahootz": {
        source: "iana",
        extensions: ["ktz", "ktr"]
      },
      "application/vnd.kde.karbon": {
        source: "iana",
        extensions: ["karbon"]
      },
      "application/vnd.kde.kchart": {
        source: "iana",
        extensions: ["chrt"]
      },
      "application/vnd.kde.kformula": {
        source: "iana",
        extensions: ["kfo"]
      },
      "application/vnd.kde.kivio": {
        source: "iana",
        extensions: ["flw"]
      },
      "application/vnd.kde.kontour": {
        source: "iana",
        extensions: ["kon"]
      },
      "application/vnd.kde.kpresenter": {
        source: "iana",
        extensions: ["kpr", "kpt"]
      },
      "application/vnd.kde.kspread": {
        source: "iana",
        extensions: ["ksp"]
      },
      "application/vnd.kde.kword": {
        source: "iana",
        extensions: ["kwd", "kwt"]
      },
      "application/vnd.kenameaapp": {
        source: "iana",
        extensions: ["htke"]
      },
      "application/vnd.kidspiration": {
        source: "iana",
        extensions: ["kia"]
      },
      "application/vnd.kinar": {
        source: "iana",
        extensions: ["kne", "knp"]
      },
      "application/vnd.koan": {
        source: "iana",
        extensions: ["skp", "skd", "skt", "skm"]
      },
      "application/vnd.kodak-descriptor": {
        source: "iana",
        extensions: ["sse"]
      },
      "application/vnd.las.las+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.las.las+xml": {
        source: "iana",
        extensions: ["lasxml"]
      },
      "application/vnd.liberty-request+xml": {
        source: "iana"
      },
      "application/vnd.llamagraphics.life-balance.desktop": {
        source: "iana",
        extensions: ["lbd"]
      },
      "application/vnd.llamagraphics.life-balance.exchange+xml": {
        source: "iana",
        extensions: ["lbe"]
      },
      "application/vnd.lotus-1-2-3": {
        source: "iana",
        extensions: ["123"]
      },
      "application/vnd.lotus-approach": {
        source: "iana",
        extensions: ["apr"]
      },
      "application/vnd.lotus-freelance": {
        source: "iana",
        extensions: ["pre"]
      },
      "application/vnd.lotus-notes": {
        source: "iana",
        extensions: ["nsf"]
      },
      "application/vnd.lotus-organizer": {
        source: "iana",
        extensions: ["org"]
      },
      "application/vnd.lotus-screencam": {
        source: "iana",
        extensions: ["scm"]
      },
      "application/vnd.lotus-wordpro": {
        source: "iana",
        extensions: ["lwp"]
      },
      "application/vnd.macports.portpkg": {
        source: "iana",
        extensions: ["portpkg"]
      },
      "application/vnd.mapbox-vector-tile": {
        source: "iana"
      },
      "application/vnd.marlin.drm.actiontoken+xml": {
        source: "iana"
      },
      "application/vnd.marlin.drm.conftoken+xml": {
        source: "iana"
      },
      "application/vnd.marlin.drm.license+xml": {
        source: "iana"
      },
      "application/vnd.marlin.drm.mdcf": {
        source: "iana"
      },
      "application/vnd.mason+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.maxmind.maxmind-db": {
        source: "iana"
      },
      "application/vnd.mcd": {
        source: "iana",
        extensions: ["mcd"]
      },
      "application/vnd.medcalcdata": {
        source: "iana",
        extensions: ["mc1"]
      },
      "application/vnd.mediastation.cdkey": {
        source: "iana",
        extensions: ["cdkey"]
      },
      "application/vnd.meridian-slingshot": {
        source: "iana"
      },
      "application/vnd.mfer": {
        source: "iana",
        extensions: ["mwf"]
      },
      "application/vnd.mfmp": {
        source: "iana",
        extensions: ["mfm"]
      },
      "application/vnd.micro+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.micrografx.flo": {
        source: "iana",
        extensions: ["flo"]
      },
      "application/vnd.micrografx.igx": {
        source: "iana",
        extensions: ["igx"]
      },
      "application/vnd.microsoft.portable-executable": {
        source: "iana"
      },
      "application/vnd.microsoft.windows.thumbnail-cache": {
        source: "iana"
      },
      "application/vnd.miele+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.mif": {
        source: "iana",
        extensions: ["mif"]
      },
      "application/vnd.minisoft-hp3000-save": {
        source: "iana"
      },
      "application/vnd.mitsubishi.misty-guard.trustweb": {
        source: "iana"
      },
      "application/vnd.mobius.daf": {
        source: "iana",
        extensions: ["daf"]
      },
      "application/vnd.mobius.dis": {
        source: "iana",
        extensions: ["dis"]
      },
      "application/vnd.mobius.mbk": {
        source: "iana",
        extensions: ["mbk"]
      },
      "application/vnd.mobius.mqy": {
        source: "iana",
        extensions: ["mqy"]
      },
      "application/vnd.mobius.msl": {
        source: "iana",
        extensions: ["msl"]
      },
      "application/vnd.mobius.plc": {
        source: "iana",
        extensions: ["plc"]
      },
      "application/vnd.mobius.txf": {
        source: "iana",
        extensions: ["txf"]
      },
      "application/vnd.mophun.application": {
        source: "iana",
        extensions: ["mpn"]
      },
      "application/vnd.mophun.certificate": {
        source: "iana",
        extensions: ["mpc"]
      },
      "application/vnd.motorola.flexsuite": {
        source: "iana"
      },
      "application/vnd.motorola.flexsuite.adsi": {
        source: "iana"
      },
      "application/vnd.motorola.flexsuite.fis": {
        source: "iana"
      },
      "application/vnd.motorola.flexsuite.gotap": {
        source: "iana"
      },
      "application/vnd.motorola.flexsuite.kmr": {
        source: "iana"
      },
      "application/vnd.motorola.flexsuite.ttc": {
        source: "iana"
      },
      "application/vnd.motorola.flexsuite.wem": {
        source: "iana"
      },
      "application/vnd.motorola.iprm": {
        source: "iana"
      },
      "application/vnd.mozilla.xul+xml": {
        source: "iana",
        compressible: true,
        extensions: ["xul"]
      },
      "application/vnd.ms-3mfdocument": {
        source: "iana"
      },
      "application/vnd.ms-artgalry": {
        source: "iana",
        extensions: ["cil"]
      },
      "application/vnd.ms-asf": {
        source: "iana"
      },
      "application/vnd.ms-cab-compressed": {
        source: "iana",
        extensions: ["cab"]
      },
      "application/vnd.ms-color.iccprofile": {
        source: "apache"
      },
      "application/vnd.ms-excel": {
        source: "iana",
        compressible: false,
        extensions: ["xls", "xlm", "xla", "xlc", "xlt", "xlw"]
      },
      "application/vnd.ms-excel.addin.macroenabled.12": {
        source: "iana",
        extensions: ["xlam"]
      },
      "application/vnd.ms-excel.sheet.binary.macroenabled.12": {
        source: "iana",
        extensions: ["xlsb"]
      },
      "application/vnd.ms-excel.sheet.macroenabled.12": {
        source: "iana",
        extensions: ["xlsm"]
      },
      "application/vnd.ms-excel.template.macroenabled.12": {
        source: "iana",
        extensions: ["xltm"]
      },
      "application/vnd.ms-fontobject": {
        source: "iana",
        compressible: true,
        extensions: ["eot"]
      },
      "application/vnd.ms-htmlhelp": {
        source: "iana",
        extensions: ["chm"]
      },
      "application/vnd.ms-ims": {
        source: "iana",
        extensions: ["ims"]
      },
      "application/vnd.ms-lrm": {
        source: "iana",
        extensions: ["lrm"]
      },
      "application/vnd.ms-office.activex+xml": {
        source: "iana"
      },
      "application/vnd.ms-officetheme": {
        source: "iana",
        extensions: ["thmx"]
      },
      "application/vnd.ms-opentype": {
        source: "apache",
        compressible: true
      },
      "application/vnd.ms-outlook": {
        compressible: false,
        extensions: ["msg"]
      },
      "application/vnd.ms-package.obfuscated-opentype": {
        source: "apache"
      },
      "application/vnd.ms-pki.seccat": {
        source: "apache",
        extensions: ["cat"]
      },
      "application/vnd.ms-pki.stl": {
        source: "apache",
        extensions: ["stl"]
      },
      "application/vnd.ms-playready.initiator+xml": {
        source: "iana"
      },
      "application/vnd.ms-powerpoint": {
        source: "iana",
        compressible: false,
        extensions: ["ppt", "pps", "pot"]
      },
      "application/vnd.ms-powerpoint.addin.macroenabled.12": {
        source: "iana",
        extensions: ["ppam"]
      },
      "application/vnd.ms-powerpoint.presentation.macroenabled.12": {
        source: "iana",
        extensions: ["pptm"]
      },
      "application/vnd.ms-powerpoint.slide.macroenabled.12": {
        source: "iana",
        extensions: ["sldm"]
      },
      "application/vnd.ms-powerpoint.slideshow.macroenabled.12": {
        source: "iana",
        extensions: ["ppsm"]
      },
      "application/vnd.ms-powerpoint.template.macroenabled.12": {
        source: "iana",
        extensions: ["potm"]
      },
      "application/vnd.ms-printdevicecapabilities+xml": {
        source: "iana"
      },
      "application/vnd.ms-printing.printticket+xml": {
        source: "apache"
      },
      "application/vnd.ms-printschematicket+xml": {
        source: "iana"
      },
      "application/vnd.ms-project": {
        source: "iana",
        extensions: ["mpp", "mpt"]
      },
      "application/vnd.ms-tnef": {
        source: "iana"
      },
      "application/vnd.ms-windows.devicepairing": {
        source: "iana"
      },
      "application/vnd.ms-windows.nwprinting.oob": {
        source: "iana"
      },
      "application/vnd.ms-windows.printerpairing": {
        source: "iana"
      },
      "application/vnd.ms-windows.wsd.oob": {
        source: "iana"
      },
      "application/vnd.ms-wmdrm.lic-chlg-req": {
        source: "iana"
      },
      "application/vnd.ms-wmdrm.lic-resp": {
        source: "iana"
      },
      "application/vnd.ms-wmdrm.meter-chlg-req": {
        source: "iana"
      },
      "application/vnd.ms-wmdrm.meter-resp": {
        source: "iana"
      },
      "application/vnd.ms-word.document.macroenabled.12": {
        source: "iana",
        extensions: ["docm"]
      },
      "application/vnd.ms-word.template.macroenabled.12": {
        source: "iana",
        extensions: ["dotm"]
      },
      "application/vnd.ms-works": {
        source: "iana",
        extensions: ["wps", "wks", "wcm", "wdb"]
      },
      "application/vnd.ms-wpl": {
        source: "iana",
        extensions: ["wpl"]
      },
      "application/vnd.ms-xpsdocument": {
        source: "iana",
        compressible: false,
        extensions: ["xps"]
      },
      "application/vnd.msa-disk-image": {
        source: "iana"
      },
      "application/vnd.mseq": {
        source: "iana",
        extensions: ["mseq"]
      },
      "application/vnd.msign": {
        source: "iana"
      },
      "application/vnd.multiad.creator": {
        source: "iana"
      },
      "application/vnd.multiad.creator.cif": {
        source: "iana"
      },
      "application/vnd.music-niff": {
        source: "iana"
      },
      "application/vnd.musician": {
        source: "iana",
        extensions: ["mus"]
      },
      "application/vnd.muvee.style": {
        source: "iana",
        extensions: ["msty"]
      },
      "application/vnd.mynfc": {
        source: "iana",
        extensions: ["taglet"]
      },
      "application/vnd.ncd.control": {
        source: "iana"
      },
      "application/vnd.ncd.reference": {
        source: "iana"
      },
      "application/vnd.nearst.inv+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.nervana": {
        source: "iana"
      },
      "application/vnd.netfpx": {
        source: "iana"
      },
      "application/vnd.neurolanguage.nlu": {
        source: "iana",
        extensions: ["nlu"]
      },
      "application/vnd.nintendo.nitro.rom": {
        source: "iana"
      },
      "application/vnd.nintendo.snes.rom": {
        source: "iana"
      },
      "application/vnd.nitf": {
        source: "iana",
        extensions: ["ntf", "nitf"]
      },
      "application/vnd.noblenet-directory": {
        source: "iana",
        extensions: ["nnd"]
      },
      "application/vnd.noblenet-sealer": {
        source: "iana",
        extensions: ["nns"]
      },
      "application/vnd.noblenet-web": {
        source: "iana",
        extensions: ["nnw"]
      },
      "application/vnd.nokia.catalogs": {
        source: "iana"
      },
      "application/vnd.nokia.conml+wbxml": {
        source: "iana"
      },
      "application/vnd.nokia.conml+xml": {
        source: "iana"
      },
      "application/vnd.nokia.iptv.config+xml": {
        source: "iana"
      },
      "application/vnd.nokia.isds-radio-presets": {
        source: "iana"
      },
      "application/vnd.nokia.landmark+wbxml": {
        source: "iana"
      },
      "application/vnd.nokia.landmark+xml": {
        source: "iana"
      },
      "application/vnd.nokia.landmarkcollection+xml": {
        source: "iana"
      },
      "application/vnd.nokia.n-gage.ac+xml": {
        source: "iana"
      },
      "application/vnd.nokia.n-gage.data": {
        source: "iana",
        extensions: ["ngdat"]
      },
      "application/vnd.nokia.n-gage.symbian.install": {
        source: "iana",
        extensions: ["n-gage"]
      },
      "application/vnd.nokia.ncd": {
        source: "iana"
      },
      "application/vnd.nokia.pcd+wbxml": {
        source: "iana"
      },
      "application/vnd.nokia.pcd+xml": {
        source: "iana"
      },
      "application/vnd.nokia.radio-preset": {
        source: "iana",
        extensions: ["rpst"]
      },
      "application/vnd.nokia.radio-presets": {
        source: "iana",
        extensions: ["rpss"]
      },
      "application/vnd.novadigm.edm": {
        source: "iana",
        extensions: ["edm"]
      },
      "application/vnd.novadigm.edx": {
        source: "iana",
        extensions: ["edx"]
      },
      "application/vnd.novadigm.ext": {
        source: "iana",
        extensions: ["ext"]
      },
      "application/vnd.ntt-local.content-share": {
        source: "iana"
      },
      "application/vnd.ntt-local.file-transfer": {
        source: "iana"
      },
      "application/vnd.ntt-local.ogw_remote-access": {
        source: "iana"
      },
      "application/vnd.ntt-local.sip-ta_remote": {
        source: "iana"
      },
      "application/vnd.ntt-local.sip-ta_tcp_stream": {
        source: "iana"
      },
      "application/vnd.oasis.opendocument.chart": {
        source: "iana",
        extensions: ["odc"]
      },
      "application/vnd.oasis.opendocument.chart-template": {
        source: "iana",
        extensions: ["otc"]
      },
      "application/vnd.oasis.opendocument.database": {
        source: "iana",
        extensions: ["odb"]
      },
      "application/vnd.oasis.opendocument.formula": {
        source: "iana",
        extensions: ["odf"]
      },
      "application/vnd.oasis.opendocument.formula-template": {
        source: "iana",
        extensions: ["odft"]
      },
      "application/vnd.oasis.opendocument.graphics": {
        source: "iana",
        compressible: false,
        extensions: ["odg"]
      },
      "application/vnd.oasis.opendocument.graphics-template": {
        source: "iana",
        extensions: ["otg"]
      },
      "application/vnd.oasis.opendocument.image": {
        source: "iana",
        extensions: ["odi"]
      },
      "application/vnd.oasis.opendocument.image-template": {
        source: "iana",
        extensions: ["oti"]
      },
      "application/vnd.oasis.opendocument.presentation": {
        source: "iana",
        compressible: false,
        extensions: ["odp"]
      },
      "application/vnd.oasis.opendocument.presentation-template": {
        source: "iana",
        extensions: ["otp"]
      },
      "application/vnd.oasis.opendocument.spreadsheet": {
        source: "iana",
        compressible: false,
        extensions: ["ods"]
      },
      "application/vnd.oasis.opendocument.spreadsheet-template": {
        source: "iana",
        extensions: ["ots"]
      },
      "application/vnd.oasis.opendocument.text": {
        source: "iana",
        compressible: false,
        extensions: ["odt"]
      },
      "application/vnd.oasis.opendocument.text-master": {
        source: "iana",
        extensions: ["odm"]
      },
      "application/vnd.oasis.opendocument.text-template": {
        source: "iana",
        extensions: ["ott"]
      },
      "application/vnd.oasis.opendocument.text-web": {
        source: "iana",
        extensions: ["oth"]
      },
      "application/vnd.obn": {
        source: "iana"
      },
      "application/vnd.ocf+cbor": {
        source: "iana"
      },
      "application/vnd.oftn.l10n+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.oipf.contentaccessdownload+xml": {
        source: "iana"
      },
      "application/vnd.oipf.contentaccessstreaming+xml": {
        source: "iana"
      },
      "application/vnd.oipf.cspg-hexbinary": {
        source: "iana"
      },
      "application/vnd.oipf.dae.svg+xml": {
        source: "iana"
      },
      "application/vnd.oipf.dae.xhtml+xml": {
        source: "iana"
      },
      "application/vnd.oipf.mippvcontrolmessage+xml": {
        source: "iana"
      },
      "application/vnd.oipf.pae.gem": {
        source: "iana"
      },
      "application/vnd.oipf.spdiscovery+xml": {
        source: "iana"
      },
      "application/vnd.oipf.spdlist+xml": {
        source: "iana"
      },
      "application/vnd.oipf.ueprofile+xml": {
        source: "iana"
      },
      "application/vnd.oipf.userprofile+xml": {
        source: "iana"
      },
      "application/vnd.olpc-sugar": {
        source: "iana",
        extensions: ["xo"]
      },
      "application/vnd.oma-scws-config": {
        source: "iana"
      },
      "application/vnd.oma-scws-http-request": {
        source: "iana"
      },
      "application/vnd.oma-scws-http-response": {
        source: "iana"
      },
      "application/vnd.oma.bcast.associated-procedure-parameter+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.drm-trigger+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.imd+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.ltkm": {
        source: "iana"
      },
      "application/vnd.oma.bcast.notification+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.provisioningtrigger": {
        source: "iana"
      },
      "application/vnd.oma.bcast.sgboot": {
        source: "iana"
      },
      "application/vnd.oma.bcast.sgdd+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.sgdu": {
        source: "iana"
      },
      "application/vnd.oma.bcast.simple-symbol-container": {
        source: "iana"
      },
      "application/vnd.oma.bcast.smartcard-trigger+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.sprov+xml": {
        source: "iana"
      },
      "application/vnd.oma.bcast.stkm": {
        source: "iana"
      },
      "application/vnd.oma.cab-address-book+xml": {
        source: "iana"
      },
      "application/vnd.oma.cab-feature-handler+xml": {
        source: "iana"
      },
      "application/vnd.oma.cab-pcc+xml": {
        source: "iana"
      },
      "application/vnd.oma.cab-subs-invite+xml": {
        source: "iana"
      },
      "application/vnd.oma.cab-user-prefs+xml": {
        source: "iana"
      },
      "application/vnd.oma.dcd": {
        source: "iana"
      },
      "application/vnd.oma.dcdc": {
        source: "iana"
      },
      "application/vnd.oma.dd2+xml": {
        source: "iana",
        extensions: ["dd2"]
      },
      "application/vnd.oma.drm.risd+xml": {
        source: "iana"
      },
      "application/vnd.oma.group-usage-list+xml": {
        source: "iana"
      },
      "application/vnd.oma.lwm2m+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.oma.lwm2m+tlv": {
        source: "iana"
      },
      "application/vnd.oma.pal+xml": {
        source: "iana"
      },
      "application/vnd.oma.poc.detailed-progress-report+xml": {
        source: "iana"
      },
      "application/vnd.oma.poc.final-report+xml": {
        source: "iana"
      },
      "application/vnd.oma.poc.groups+xml": {
        source: "iana"
      },
      "application/vnd.oma.poc.invocation-descriptor+xml": {
        source: "iana"
      },
      "application/vnd.oma.poc.optimized-progress-report+xml": {
        source: "iana"
      },
      "application/vnd.oma.push": {
        source: "iana"
      },
      "application/vnd.oma.scidm.messages+xml": {
        source: "iana"
      },
      "application/vnd.oma.xcap-directory+xml": {
        source: "iana"
      },
      "application/vnd.omads-email+xml": {
        source: "iana"
      },
      "application/vnd.omads-file+xml": {
        source: "iana"
      },
      "application/vnd.omads-folder+xml": {
        source: "iana"
      },
      "application/vnd.omaloc-supl-init": {
        source: "iana"
      },
      "application/vnd.onepager": {
        source: "iana"
      },
      "application/vnd.onepagertamp": {
        source: "iana"
      },
      "application/vnd.onepagertamx": {
        source: "iana"
      },
      "application/vnd.onepagertat": {
        source: "iana"
      },
      "application/vnd.onepagertatp": {
        source: "iana"
      },
      "application/vnd.onepagertatx": {
        source: "iana"
      },
      "application/vnd.openblox.game+xml": {
        source: "iana"
      },
      "application/vnd.openblox.game-binary": {
        source: "iana"
      },
      "application/vnd.openeye.oeb": {
        source: "iana"
      },
      "application/vnd.openofficeorg.extension": {
        source: "apache",
        extensions: ["oxt"]
      },
      "application/vnd.openstreetmap.data+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.custom-properties+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.customxmlproperties+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawing+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawingml.chart+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawingml.chartshapes+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawingml.diagramcolors+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawingml.diagramdata+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawingml.diagramlayout+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.drawingml.diagramstyle+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.extended-properties+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.commentauthors+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.comments+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.handoutmaster+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.notesmaster+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.notesslide+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": {
        source: "iana",
        compressible: false,
        extensions: ["pptx"]
      },
      "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.presprops+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slide": {
        source: "iana",
        extensions: ["sldx"]
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slide+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slidelayout+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slidemaster+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slideshow": {
        source: "iana",
        extensions: ["ppsx"]
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.slideupdateinfo+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.tablestyles+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.tags+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.template": {
        source: "iana",
        extensions: ["potx"]
      },
      "application/vnd.openxmlformats-officedocument.presentationml.template.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.presentationml.viewprops+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.calcchain+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.chartsheet+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.connections+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.dialogsheet+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.externallink+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.pivotcachedefinition+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.pivotcacherecords+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.pivottable+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.querytable+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.revisionheaders+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.revisionlog+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sharedstrings+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {
        source: "iana",
        compressible: false,
        extensions: ["xlsx"]
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheetmetadata+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.tablesinglecells+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.template": {
        source: "iana",
        extensions: ["xltx"]
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.usernames+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.volatiledependencies+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.theme+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.themeoverride+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.vmldrawing": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
        source: "iana",
        compressible: false,
        extensions: ["docx"]
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document.glossary+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.endnotes+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.fonttable+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.template": {
        source: "iana",
        extensions: ["dotx"]
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-officedocument.wordprocessingml.websettings+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-package.core-properties+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-package.digital-signature-xmlsignature+xml": {
        source: "iana"
      },
      "application/vnd.openxmlformats-package.relationships+xml": {
        source: "iana"
      },
      "application/vnd.oracle.resource+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.orange.indata": {
        source: "iana"
      },
      "application/vnd.osa.netdeploy": {
        source: "iana"
      },
      "application/vnd.osgeo.mapguide.package": {
        source: "iana",
        extensions: ["mgp"]
      },
      "application/vnd.osgi.bundle": {
        source: "iana"
      },
      "application/vnd.osgi.dp": {
        source: "iana",
        extensions: ["dp"]
      },
      "application/vnd.osgi.subsystem": {
        source: "iana",
        extensions: ["esa"]
      },
      "application/vnd.otps.ct-kip+xml": {
        source: "iana"
      },
      "application/vnd.oxli.countgraph": {
        source: "iana"
      },
      "application/vnd.pagerduty+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.palm": {
        source: "iana",
        extensions: ["pdb", "pqa", "oprc"]
      },
      "application/vnd.panoply": {
        source: "iana"
      },
      "application/vnd.paos+xml": {
        source: "iana"
      },
      "application/vnd.paos.xml": {
        source: "apache"
      },
      "application/vnd.patentdive": {
        source: "iana"
      },
      "application/vnd.pawaafile": {
        source: "iana",
        extensions: ["paw"]
      },
      "application/vnd.pcos": {
        source: "iana"
      },
      "application/vnd.pg.format": {
        source: "iana",
        extensions: ["str"]
      },
      "application/vnd.pg.osasli": {
        source: "iana",
        extensions: ["ei6"]
      },
      "application/vnd.piaccess.application-licence": {
        source: "iana"
      },
      "application/vnd.picsel": {
        source: "iana",
        extensions: ["efif"]
      },
      "application/vnd.pmi.widget": {
        source: "iana",
        extensions: ["wg"]
      },
      "application/vnd.poc.group-advertisement+xml": {
        source: "iana"
      },
      "application/vnd.pocketlearn": {
        source: "iana",
        extensions: ["plf"]
      },
      "application/vnd.powerbuilder6": {
        source: "iana",
        extensions: ["pbd"]
      },
      "application/vnd.powerbuilder6-s": {
        source: "iana"
      },
      "application/vnd.powerbuilder7": {
        source: "iana"
      },
      "application/vnd.powerbuilder7-s": {
        source: "iana"
      },
      "application/vnd.powerbuilder75": {
        source: "iana"
      },
      "application/vnd.powerbuilder75-s": {
        source: "iana"
      },
      "application/vnd.preminet": {
        source: "iana"
      },
      "application/vnd.previewsystems.box": {
        source: "iana",
        extensions: ["box"]
      },
      "application/vnd.proteus.magazine": {
        source: "iana",
        extensions: ["mgz"]
      },
      "application/vnd.publishare-delta-tree": {
        source: "iana",
        extensions: ["qps"]
      },
      "application/vnd.pvi.ptid1": {
        source: "iana",
        extensions: ["ptid"]
      },
      "application/vnd.pwg-multiplexed": {
        source: "iana"
      },
      "application/vnd.pwg-xhtml-print+xml": {
        source: "iana"
      },
      "application/vnd.qualcomm.brew-app-res": {
        source: "iana"
      },
      "application/vnd.quarantainenet": {
        source: "iana"
      },
      "application/vnd.quark.quarkxpress": {
        source: "iana",
        extensions: ["qxd", "qxt", "qwd", "qwt", "qxl", "qxb"]
      },
      "application/vnd.quobject-quoxdocument": {
        source: "iana"
      },
      "application/vnd.radisys.moml+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-audit+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-audit-conf+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-audit-conn+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-audit-dialog+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-audit-stream+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-conf+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog-base+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog-fax-detect+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog-fax-sendrecv+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog-group+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog-speech+xml": {
        source: "iana"
      },
      "application/vnd.radisys.msml-dialog-transform+xml": {
        source: "iana"
      },
      "application/vnd.rainstor.data": {
        source: "iana"
      },
      "application/vnd.rapid": {
        source: "iana"
      },
      "application/vnd.rar": {
        source: "iana"
      },
      "application/vnd.realvnc.bed": {
        source: "iana",
        extensions: ["bed"]
      },
      "application/vnd.recordare.musicxml": {
        source: "iana",
        extensions: ["mxl"]
      },
      "application/vnd.recordare.musicxml+xml": {
        source: "iana",
        extensions: ["musicxml"]
      },
      "application/vnd.renlearn.rlprint": {
        source: "iana"
      },
      "application/vnd.restful+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.rig.cryptonote": {
        source: "iana",
        extensions: ["cryptonote"]
      },
      "application/vnd.rim.cod": {
        source: "apache",
        extensions: ["cod"]
      },
      "application/vnd.rn-realmedia": {
        source: "apache",
        extensions: ["rm"]
      },
      "application/vnd.rn-realmedia-vbr": {
        source: "apache",
        extensions: ["rmvb"]
      },
      "application/vnd.route66.link66+xml": {
        source: "iana",
        extensions: ["link66"]
      },
      "application/vnd.rs-274x": {
        source: "iana"
      },
      "application/vnd.ruckus.download": {
        source: "iana"
      },
      "application/vnd.s3sms": {
        source: "iana"
      },
      "application/vnd.sailingtracker.track": {
        source: "iana",
        extensions: ["st"]
      },
      "application/vnd.sbm.cid": {
        source: "iana"
      },
      "application/vnd.sbm.mid2": {
        source: "iana"
      },
      "application/vnd.scribus": {
        source: "iana"
      },
      "application/vnd.sealed.3df": {
        source: "iana"
      },
      "application/vnd.sealed.csf": {
        source: "iana"
      },
      "application/vnd.sealed.doc": {
        source: "iana"
      },
      "application/vnd.sealed.eml": {
        source: "iana"
      },
      "application/vnd.sealed.mht": {
        source: "iana"
      },
      "application/vnd.sealed.net": {
        source: "iana"
      },
      "application/vnd.sealed.ppt": {
        source: "iana"
      },
      "application/vnd.sealed.tiff": {
        source: "iana"
      },
      "application/vnd.sealed.xls": {
        source: "iana"
      },
      "application/vnd.sealedmedia.softseal.html": {
        source: "iana"
      },
      "application/vnd.sealedmedia.softseal.pdf": {
        source: "iana"
      },
      "application/vnd.seemail": {
        source: "iana",
        extensions: ["see"]
      },
      "application/vnd.sema": {
        source: "iana",
        extensions: ["sema"]
      },
      "application/vnd.semd": {
        source: "iana",
        extensions: ["semd"]
      },
      "application/vnd.semf": {
        source: "iana",
        extensions: ["semf"]
      },
      "application/vnd.shana.informed.formdata": {
        source: "iana",
        extensions: ["ifm"]
      },
      "application/vnd.shana.informed.formtemplate": {
        source: "iana",
        extensions: ["itp"]
      },
      "application/vnd.shana.informed.interchange": {
        source: "iana",
        extensions: ["iif"]
      },
      "application/vnd.shana.informed.package": {
        source: "iana",
        extensions: ["ipk"]
      },
      "application/vnd.sigrok.session": {
        source: "iana"
      },
      "application/vnd.simtech-mindmapper": {
        source: "iana",
        extensions: ["twd", "twds"]
      },
      "application/vnd.siren+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.smaf": {
        source: "iana",
        extensions: ["mmf"]
      },
      "application/vnd.smart.notebook": {
        source: "iana"
      },
      "application/vnd.smart.teacher": {
        source: "iana",
        extensions: ["teacher"]
      },
      "application/vnd.software602.filler.form+xml": {
        source: "iana"
      },
      "application/vnd.software602.filler.form-xml-zip": {
        source: "iana"
      },
      "application/vnd.solent.sdkm+xml": {
        source: "iana",
        extensions: ["sdkm", "sdkd"]
      },
      "application/vnd.spotfire.dxp": {
        source: "iana",
        extensions: ["dxp"]
      },
      "application/vnd.spotfire.sfs": {
        source: "iana",
        extensions: ["sfs"]
      },
      "application/vnd.sqlite3": {
        source: "iana"
      },
      "application/vnd.sss-cod": {
        source: "iana"
      },
      "application/vnd.sss-dtf": {
        source: "iana"
      },
      "application/vnd.sss-ntf": {
        source: "iana"
      },
      "application/vnd.stardivision.calc": {
        source: "apache",
        extensions: ["sdc"]
      },
      "application/vnd.stardivision.draw": {
        source: "apache",
        extensions: ["sda"]
      },
      "application/vnd.stardivision.impress": {
        source: "apache",
        extensions: ["sdd"]
      },
      "application/vnd.stardivision.math": {
        source: "apache",
        extensions: ["smf"]
      },
      "application/vnd.stardivision.writer": {
        source: "apache",
        extensions: ["sdw", "vor"]
      },
      "application/vnd.stardivision.writer-global": {
        source: "apache",
        extensions: ["sgl"]
      },
      "application/vnd.stepmania.package": {
        source: "iana",
        extensions: ["smzip"]
      },
      "application/vnd.stepmania.stepchart": {
        source: "iana",
        extensions: ["sm"]
      },
      "application/vnd.street-stream": {
        source: "iana"
      },
      "application/vnd.sun.wadl+xml": {
        source: "iana",
        compressible: true,
        extensions: ["wadl"]
      },
      "application/vnd.sun.xml.calc": {
        source: "apache",
        extensions: ["sxc"]
      },
      "application/vnd.sun.xml.calc.template": {
        source: "apache",
        extensions: ["stc"]
      },
      "application/vnd.sun.xml.draw": {
        source: "apache",
        extensions: ["sxd"]
      },
      "application/vnd.sun.xml.draw.template": {
        source: "apache",
        extensions: ["std"]
      },
      "application/vnd.sun.xml.impress": {
        source: "apache",
        extensions: ["sxi"]
      },
      "application/vnd.sun.xml.impress.template": {
        source: "apache",
        extensions: ["sti"]
      },
      "application/vnd.sun.xml.math": {
        source: "apache",
        extensions: ["sxm"]
      },
      "application/vnd.sun.xml.writer": {
        source: "apache",
        extensions: ["sxw"]
      },
      "application/vnd.sun.xml.writer.global": {
        source: "apache",
        extensions: ["sxg"]
      },
      "application/vnd.sun.xml.writer.template": {
        source: "apache",
        extensions: ["stw"]
      },
      "application/vnd.sus-calendar": {
        source: "iana",
        extensions: ["sus", "susp"]
      },
      "application/vnd.svd": {
        source: "iana",
        extensions: ["svd"]
      },
      "application/vnd.swiftview-ics": {
        source: "iana"
      },
      "application/vnd.symbian.install": {
        source: "apache",
        extensions: ["sis", "sisx"]
      },
      "application/vnd.syncml+xml": {
        source: "iana",
        extensions: ["xsm"]
      },
      "application/vnd.syncml.dm+wbxml": {
        source: "iana",
        extensions: ["bdm"]
      },
      "application/vnd.syncml.dm+xml": {
        source: "iana",
        extensions: ["xdm"]
      },
      "application/vnd.syncml.dm.notification": {
        source: "iana"
      },
      "application/vnd.syncml.dmddf+wbxml": {
        source: "iana"
      },
      "application/vnd.syncml.dmddf+xml": {
        source: "iana"
      },
      "application/vnd.syncml.dmtnds+wbxml": {
        source: "iana"
      },
      "application/vnd.syncml.dmtnds+xml": {
        source: "iana"
      },
      "application/vnd.syncml.ds.notification": {
        source: "iana"
      },
      "application/vnd.tableschema+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.tao.intent-module-archive": {
        source: "iana",
        extensions: ["tao"]
      },
      "application/vnd.tcpdump.pcap": {
        source: "iana",
        extensions: ["pcap", "cap", "dmp"]
      },
      "application/vnd.tmd.mediaflex.api+xml": {
        source: "iana"
      },
      "application/vnd.tml": {
        source: "iana"
      },
      "application/vnd.tmobile-livetv": {
        source: "iana",
        extensions: ["tmo"]
      },
      "application/vnd.tri.onesource": {
        source: "iana"
      },
      "application/vnd.trid.tpt": {
        source: "iana",
        extensions: ["tpt"]
      },
      "application/vnd.triscape.mxs": {
        source: "iana",
        extensions: ["mxs"]
      },
      "application/vnd.trueapp": {
        source: "iana",
        extensions: ["tra"]
      },
      "application/vnd.truedoc": {
        source: "iana"
      },
      "application/vnd.ubisoft.webplayer": {
        source: "iana"
      },
      "application/vnd.ufdl": {
        source: "iana",
        extensions: ["ufd", "ufdl"]
      },
      "application/vnd.uiq.theme": {
        source: "iana",
        extensions: ["utz"]
      },
      "application/vnd.umajin": {
        source: "iana",
        extensions: ["umj"]
      },
      "application/vnd.unity": {
        source: "iana",
        extensions: ["unityweb"]
      },
      "application/vnd.uoml+xml": {
        source: "iana",
        extensions: ["uoml"]
      },
      "application/vnd.uplanet.alert": {
        source: "iana"
      },
      "application/vnd.uplanet.alert-wbxml": {
        source: "iana"
      },
      "application/vnd.uplanet.bearer-choice": {
        source: "iana"
      },
      "application/vnd.uplanet.bearer-choice-wbxml": {
        source: "iana"
      },
      "application/vnd.uplanet.cacheop": {
        source: "iana"
      },
      "application/vnd.uplanet.cacheop-wbxml": {
        source: "iana"
      },
      "application/vnd.uplanet.channel": {
        source: "iana"
      },
      "application/vnd.uplanet.channel-wbxml": {
        source: "iana"
      },
      "application/vnd.uplanet.list": {
        source: "iana"
      },
      "application/vnd.uplanet.list-wbxml": {
        source: "iana"
      },
      "application/vnd.uplanet.listcmd": {
        source: "iana"
      },
      "application/vnd.uplanet.listcmd-wbxml": {
        source: "iana"
      },
      "application/vnd.uplanet.signal": {
        source: "iana"
      },
      "application/vnd.uri-map": {
        source: "iana"
      },
      "application/vnd.valve.source.material": {
        source: "iana"
      },
      "application/vnd.vcx": {
        source: "iana",
        extensions: ["vcx"]
      },
      "application/vnd.vd-study": {
        source: "iana"
      },
      "application/vnd.vectorworks": {
        source: "iana"
      },
      "application/vnd.vel+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.verimatrix.vcas": {
        source: "iana"
      },
      "application/vnd.vidsoft.vidconference": {
        source: "iana"
      },
      "application/vnd.visio": {
        source: "iana",
        extensions: ["vsd", "vst", "vss", "vsw"]
      },
      "application/vnd.visionary": {
        source: "iana",
        extensions: ["vis"]
      },
      "application/vnd.vividence.scriptfile": {
        source: "iana"
      },
      "application/vnd.vsf": {
        source: "iana",
        extensions: ["vsf"]
      },
      "application/vnd.wap.sic": {
        source: "iana"
      },
      "application/vnd.wap.slc": {
        source: "iana"
      },
      "application/vnd.wap.wbxml": {
        source: "iana",
        extensions: ["wbxml"]
      },
      "application/vnd.wap.wmlc": {
        source: "iana",
        extensions: ["wmlc"]
      },
      "application/vnd.wap.wmlscriptc": {
        source: "iana",
        extensions: ["wmlsc"]
      },
      "application/vnd.webturbo": {
        source: "iana",
        extensions: ["wtb"]
      },
      "application/vnd.wfa.p2p": {
        source: "iana"
      },
      "application/vnd.wfa.wsc": {
        source: "iana"
      },
      "application/vnd.windows.devicepairing": {
        source: "iana"
      },
      "application/vnd.wmc": {
        source: "iana"
      },
      "application/vnd.wmf.bootstrap": {
        source: "iana"
      },
      "application/vnd.wolfram.mathematica": {
        source: "iana"
      },
      "application/vnd.wolfram.mathematica.package": {
        source: "iana"
      },
      "application/vnd.wolfram.player": {
        source: "iana",
        extensions: ["nbp"]
      },
      "application/vnd.wordperfect": {
        source: "iana",
        extensions: ["wpd"]
      },
      "application/vnd.wqd": {
        source: "iana",
        extensions: ["wqd"]
      },
      "application/vnd.wrq-hp3000-labelled": {
        source: "iana"
      },
      "application/vnd.wt.stf": {
        source: "iana",
        extensions: ["stf"]
      },
      "application/vnd.wv.csp+wbxml": {
        source: "iana"
      },
      "application/vnd.wv.csp+xml": {
        source: "iana"
      },
      "application/vnd.wv.ssp+xml": {
        source: "iana"
      },
      "application/vnd.xacml+json": {
        source: "iana",
        compressible: true
      },
      "application/vnd.xara": {
        source: "iana",
        extensions: ["xar"]
      },
      "application/vnd.xfdl": {
        source: "iana",
        extensions: ["xfdl"]
      },
      "application/vnd.xfdl.webform": {
        source: "iana"
      },
      "application/vnd.xmi+xml": {
        source: "iana"
      },
      "application/vnd.xmpie.cpkg": {
        source: "iana"
      },
      "application/vnd.xmpie.dpkg": {
        source: "iana"
      },
      "application/vnd.xmpie.plan": {
        source: "iana"
      },
      "application/vnd.xmpie.ppkg": {
        source: "iana"
      },
      "application/vnd.xmpie.xlim": {
        source: "iana"
      },
      "application/vnd.yamaha.hv-dic": {
        source: "iana",
        extensions: ["hvd"]
      },
      "application/vnd.yamaha.hv-script": {
        source: "iana",
        extensions: ["hvs"]
      },
      "application/vnd.yamaha.hv-voice": {
        source: "iana",
        extensions: ["hvp"]
      },
      "application/vnd.yamaha.openscoreformat": {
        source: "iana",
        extensions: ["osf"]
      },
      "application/vnd.yamaha.openscoreformat.osfpvg+xml": {
        source: "iana",
        extensions: ["osfpvg"]
      },
      "application/vnd.yamaha.remote-setup": {
        source: "iana"
      },
      "application/vnd.yamaha.smaf-audio": {
        source: "iana",
        extensions: ["saf"]
      },
      "application/vnd.yamaha.smaf-phrase": {
        source: "iana",
        extensions: ["spf"]
      },
      "application/vnd.yamaha.through-ngn": {
        source: "iana"
      },
      "application/vnd.yamaha.tunnel-udpencap": {
        source: "iana"
      },
      "application/vnd.yaoweme": {
        source: "iana"
      },
      "application/vnd.yellowriver-custom-menu": {
        source: "iana",
        extensions: ["cmp"]
      },
      "application/vnd.youtube.yt": {
        source: "iana"
      },
      "application/vnd.zul": {
        source: "iana",
        extensions: ["zir", "zirz"]
      },
      "application/vnd.zzazz.deck+xml": {
        source: "iana",
        extensions: ["zaz"]
      },
      "application/voicexml+xml": {
        source: "iana",
        extensions: ["vxml"]
      },
      "application/voucher-cms+json": {
        source: "iana",
        compressible: true
      },
      "application/vq-rtcpxr": {
        source: "iana"
      },
      "application/wasm": {
        compressible: true,
        extensions: ["wasm"]
      },
      "application/watcherinfo+xml": {
        source: "iana"
      },
      "application/webpush-options+json": {
        source: "iana",
        compressible: true
      },
      "application/whoispp-query": {
        source: "iana"
      },
      "application/whoispp-response": {
        source: "iana"
      },
      "application/widget": {
        source: "iana",
        extensions: ["wgt"]
      },
      "application/winhlp": {
        source: "apache",
        extensions: ["hlp"]
      },
      "application/wita": {
        source: "iana"
      },
      "application/wordperfect5.1": {
        source: "iana"
      },
      "application/wsdl+xml": {
        source: "iana",
        extensions: ["wsdl"]
      },
      "application/wspolicy+xml": {
        source: "iana",
        extensions: ["wspolicy"]
      },
      "application/x-7z-compressed": {
        source: "apache",
        compressible: false,
        extensions: ["7z"]
      },
      "application/x-abiword": {
        source: "apache",
        extensions: ["abw"]
      },
      "application/x-ace-compressed": {
        source: "apache",
        extensions: ["ace"]
      },
      "application/x-amf": {
        source: "apache"
      },
      "application/x-apple-diskimage": {
        source: "apache",
        extensions: ["dmg"]
      },
      "application/x-arj": {
        compressible: false,
        extensions: ["arj"]
      },
      "application/x-authorware-bin": {
        source: "apache",
        extensions: ["aab", "x32", "u32", "vox"]
      },
      "application/x-authorware-map": {
        source: "apache",
        extensions: ["aam"]
      },
      "application/x-authorware-seg": {
        source: "apache",
        extensions: ["aas"]
      },
      "application/x-bcpio": {
        source: "apache",
        extensions: ["bcpio"]
      },
      "application/x-bdoc": {
        compressible: false,
        extensions: ["bdoc"]
      },
      "application/x-bittorrent": {
        source: "apache",
        extensions: ["torrent"]
      },
      "application/x-blorb": {
        source: "apache",
        extensions: ["blb", "blorb"]
      },
      "application/x-bzip": {
        source: "apache",
        compressible: false,
        extensions: ["bz"]
      },
      "application/x-bzip2": {
        source: "apache",
        compressible: false,
        extensions: ["bz2", "boz"]
      },
      "application/x-cbr": {
        source: "apache",
        extensions: ["cbr", "cba", "cbt", "cbz", "cb7"]
      },
      "application/x-cdlink": {
        source: "apache",
        extensions: ["vcd"]
      },
      "application/x-cfs-compressed": {
        source: "apache",
        extensions: ["cfs"]
      },
      "application/x-chat": {
        source: "apache",
        extensions: ["chat"]
      },
      "application/x-chess-pgn": {
        source: "apache",
        extensions: ["pgn"]
      },
      "application/x-chrome-extension": {
        extensions: ["crx"]
      },
      "application/x-cocoa": {
        source: "nginx",
        extensions: ["cco"]
      },
      "application/x-compress": {
        source: "apache"
      },
      "application/x-conference": {
        source: "apache",
        extensions: ["nsc"]
      },
      "application/x-cpio": {
        source: "apache",
        extensions: ["cpio"]
      },
      "application/x-csh": {
        source: "apache",
        extensions: ["csh"]
      },
      "application/x-deb": {
        compressible: false
      },
      "application/x-debian-package": {
        source: "apache",
        extensions: ["deb", "udeb"]
      },
      "application/x-dgc-compressed": {
        source: "apache",
        extensions: ["dgc"]
      },
      "application/x-director": {
        source: "apache",
        extensions: ["dir", "dcr", "dxr", "cst", "cct", "cxt", "w3d", "fgd", "swa"]
      },
      "application/x-doom": {
        source: "apache",
        extensions: ["wad"]
      },
      "application/x-dtbncx+xml": {
        source: "apache",
        extensions: ["ncx"]
      },
      "application/x-dtbook+xml": {
        source: "apache",
        extensions: ["dtb"]
      },
      "application/x-dtbresource+xml": {
        source: "apache",
        extensions: ["res"]
      },
      "application/x-dvi": {
        source: "apache",
        compressible: false,
        extensions: ["dvi"]
      },
      "application/x-envoy": {
        source: "apache",
        extensions: ["evy"]
      },
      "application/x-eva": {
        source: "apache",
        extensions: ["eva"]
      },
      "application/x-font-bdf": {
        source: "apache",
        extensions: ["bdf"]
      },
      "application/x-font-dos": {
        source: "apache"
      },
      "application/x-font-framemaker": {
        source: "apache"
      },
      "application/x-font-ghostscript": {
        source: "apache",
        extensions: ["gsf"]
      },
      "application/x-font-libgrx": {
        source: "apache"
      },
      "application/x-font-linux-psf": {
        source: "apache",
        extensions: ["psf"]
      },
      "application/x-font-pcf": {
        source: "apache",
        extensions: ["pcf"]
      },
      "application/x-font-snf": {
        source: "apache",
        extensions: ["snf"]
      },
      "application/x-font-speedo": {
        source: "apache"
      },
      "application/x-font-sunos-news": {
        source: "apache"
      },
      "application/x-font-type1": {
        source: "apache",
        extensions: ["pfa", "pfb", "pfm", "afm"]
      },
      "application/x-font-vfont": {
        source: "apache"
      },
      "application/x-freearc": {
        source: "apache",
        extensions: ["arc"]
      },
      "application/x-futuresplash": {
        source: "apache",
        extensions: ["spl"]
      },
      "application/x-gca-compressed": {
        source: "apache",
        extensions: ["gca"]
      },
      "application/x-glulx": {
        source: "apache",
        extensions: ["ulx"]
      },
      "application/x-gnumeric": {
        source: "apache",
        extensions: ["gnumeric"]
      },
      "application/x-gramps-xml": {
        source: "apache",
        extensions: ["gramps"]
      },
      "application/x-gtar": {
        source: "apache",
        extensions: ["gtar"]
      },
      "application/x-gzip": {
        source: "apache"
      },
      "application/x-hdf": {
        source: "apache",
        extensions: ["hdf"]
      },
      "application/x-httpd-php": {
        compressible: true,
        extensions: ["php"]
      },
      "application/x-install-instructions": {
        source: "apache",
        extensions: ["install"]
      },
      "application/x-iso9660-image": {
        source: "apache",
        extensions: ["iso"]
      },
      "application/x-java-archive-diff": {
        source: "nginx",
        extensions: ["jardiff"]
      },
      "application/x-java-jnlp-file": {
        source: "apache",
        compressible: false,
        extensions: ["jnlp"]
      },
      "application/x-javascript": {
        compressible: true
      },
      "application/x-latex": {
        source: "apache",
        compressible: false,
        extensions: ["latex"]
      },
      "application/x-lua-bytecode": {
        extensions: ["luac"]
      },
      "application/x-lzh-compressed": {
        source: "apache",
        extensions: ["lzh", "lha"]
      },
      "application/x-makeself": {
        source: "nginx",
        extensions: ["run"]
      },
      "application/x-mie": {
        source: "apache",
        extensions: ["mie"]
      },
      "application/x-mobipocket-ebook": {
        source: "apache",
        extensions: ["prc", "mobi"]
      },
      "application/x-mpegurl": {
        compressible: false
      },
      "application/x-ms-application": {
        source: "apache",
        extensions: ["application"]
      },
      "application/x-ms-shortcut": {
        source: "apache",
        extensions: ["lnk"]
      },
      "application/x-ms-wmd": {
        source: "apache",
        extensions: ["wmd"]
      },
      "application/x-ms-wmz": {
        source: "apache",
        extensions: ["wmz"]
      },
      "application/x-ms-xbap": {
        source: "apache",
        extensions: ["xbap"]
      },
      "application/x-msaccess": {
        source: "apache",
        extensions: ["mdb"]
      },
      "application/x-msbinder": {
        source: "apache",
        extensions: ["obd"]
      },
      "application/x-mscardfile": {
        source: "apache",
        extensions: ["crd"]
      },
      "application/x-msclip": {
        source: "apache",
        extensions: ["clp"]
      },
      "application/x-msdos-program": {
        extensions: ["exe"]
      },
      "application/x-msdownload": {
        source: "apache",
        extensions: ["exe", "dll", "com", "bat", "msi"]
      },
      "application/x-msmediaview": {
        source: "apache",
        extensions: ["mvb", "m13", "m14"]
      },
      "application/x-msmetafile": {
        source: "apache",
        extensions: ["wmf", "wmz", "emf", "emz"]
      },
      "application/x-msmoney": {
        source: "apache",
        extensions: ["mny"]
      },
      "application/x-mspublisher": {
        source: "apache",
        extensions: ["pub"]
      },
      "application/x-msschedule": {
        source: "apache",
        extensions: ["scd"]
      },
      "application/x-msterminal": {
        source: "apache",
        extensions: ["trm"]
      },
      "application/x-mswrite": {
        source: "apache",
        extensions: ["wri"]
      },
      "application/x-netcdf": {
        source: "apache",
        extensions: ["nc", "cdf"]
      },
      "application/x-ns-proxy-autoconfig": {
        compressible: true,
        extensions: ["pac"]
      },
      "application/x-nzb": {
        source: "apache",
        extensions: ["nzb"]
      },
      "application/x-perl": {
        source: "nginx",
        extensions: ["pl", "pm"]
      },
      "application/x-pilot": {
        source: "nginx",
        extensions: ["prc", "pdb"]
      },
      "application/x-pkcs12": {
        source: "apache",
        compressible: false,
        extensions: ["p12", "pfx"]
      },
      "application/x-pkcs7-certificates": {
        source: "apache",
        extensions: ["p7b", "spc"]
      },
      "application/x-pkcs7-certreqresp": {
        source: "apache",
        extensions: ["p7r"]
      },
      "application/x-rar-compressed": {
        source: "apache",
        compressible: false,
        extensions: ["rar"]
      },
      "application/x-redhat-package-manager": {
        source: "nginx",
        extensions: ["rpm"]
      },
      "application/x-research-info-systems": {
        source: "apache",
        extensions: ["ris"]
      },
      "application/x-sea": {
        source: "nginx",
        extensions: ["sea"]
      },
      "application/x-sh": {
        source: "apache",
        compressible: true,
        extensions: ["sh"]
      },
      "application/x-shar": {
        source: "apache",
        extensions: ["shar"]
      },
      "application/x-shockwave-flash": {
        source: "apache",
        compressible: false,
        extensions: ["swf"]
      },
      "application/x-silverlight-app": {
        source: "apache",
        extensions: ["xap"]
      },
      "application/x-sql": {
        source: "apache",
        extensions: ["sql"]
      },
      "application/x-stuffit": {
        source: "apache",
        compressible: false,
        extensions: ["sit"]
      },
      "application/x-stuffitx": {
        source: "apache",
        extensions: ["sitx"]
      },
      "application/x-subrip": {
        source: "apache",
        extensions: ["srt"]
      },
      "application/x-sv4cpio": {
        source: "apache",
        extensions: ["sv4cpio"]
      },
      "application/x-sv4crc": {
        source: "apache",
        extensions: ["sv4crc"]
      },
      "application/x-t3vm-image": {
        source: "apache",
        extensions: ["t3"]
      },
      "application/x-tads": {
        source: "apache",
        extensions: ["gam"]
      },
      "application/x-tar": {
        source: "apache",
        compressible: true,
        extensions: ["tar"]
      },
      "application/x-tcl": {
        source: "apache",
        extensions: ["tcl", "tk"]
      },
      "application/x-tex": {
        source: "apache",
        extensions: ["tex"]
      },
      "application/x-tex-tfm": {
        source: "apache",
        extensions: ["tfm"]
      },
      "application/x-texinfo": {
        source: "apache",
        extensions: ["texinfo", "texi"]
      },
      "application/x-tgif": {
        source: "apache",
        extensions: ["obj"]
      },
      "application/x-ustar": {
        source: "apache",
        extensions: ["ustar"]
      },
      "application/x-virtualbox-hdd": {
        compressible: true,
        extensions: ["hdd"]
      },
      "application/x-virtualbox-ova": {
        compressible: true,
        extensions: ["ova"]
      },
      "application/x-virtualbox-ovf": {
        compressible: true,
        extensions: ["ovf"]
      },
      "application/x-virtualbox-vbox": {
        compressible: true,
        extensions: ["vbox"]
      },
      "application/x-virtualbox-vbox-extpack": {
        compressible: false,
        extensions: ["vbox-extpack"]
      },
      "application/x-virtualbox-vdi": {
        compressible: true,
        extensions: ["vdi"]
      },
      "application/x-virtualbox-vhd": {
        compressible: true,
        extensions: ["vhd"]
      },
      "application/x-virtualbox-vmdk": {
        compressible: true,
        extensions: ["vmdk"]
      },
      "application/x-wais-source": {
        source: "apache",
        extensions: ["src"]
      },
      "application/x-web-app-manifest+json": {
        compressible: true,
        extensions: ["webapp"]
      },
      "application/x-www-form-urlencoded": {
        source: "iana",
        compressible: true
      },
      "application/x-x509-ca-cert": {
        source: "apache",
        extensions: ["der", "crt", "pem"]
      },
      "application/x-xfig": {
        source: "apache",
        extensions: ["fig"]
      },
      "application/x-xliff+xml": {
        source: "apache",
        extensions: ["xlf"]
      },
      "application/x-xpinstall": {
        source: "apache",
        compressible: false,
        extensions: ["xpi"]
      },
      "application/x-xz": {
        source: "apache",
        extensions: ["xz"]
      },
      "application/x-zmachine": {
        source: "apache",
        extensions: ["z1", "z2", "z3", "z4", "z5", "z6", "z7", "z8"]
      },
      "application/x400-bp": {
        source: "iana"
      },
      "application/xacml+xml": {
        source: "iana"
      },
      "application/xaml+xml": {
        source: "apache",
        extensions: ["xaml"]
      },
      "application/xcap-att+xml": {
        source: "iana"
      },
      "application/xcap-caps+xml": {
        source: "iana"
      },
      "application/xcap-diff+xml": {
        source: "iana",
        extensions: ["xdf"]
      },
      "application/xcap-el+xml": {
        source: "iana"
      },
      "application/xcap-error+xml": {
        source: "iana"
      },
      "application/xcap-ns+xml": {
        source: "iana"
      },
      "application/xcon-conference-info+xml": {
        source: "iana"
      },
      "application/xcon-conference-info-diff+xml": {
        source: "iana"
      },
      "application/xenc+xml": {
        source: "iana",
        extensions: ["xenc"]
      },
      "application/xhtml+xml": {
        source: "iana",
        compressible: true,
        extensions: ["xhtml", "xht"]
      },
      "application/xhtml-voice+xml": {
        source: "apache"
      },
      "application/xml": {
        source: "iana",
        compressible: true,
        extensions: ["xml", "xsl", "xsd", "rng"]
      },
      "application/xml-dtd": {
        source: "iana",
        compressible: true,
        extensions: ["dtd"]
      },
      "application/xml-external-parsed-entity": {
        source: "iana"
      },
      "application/xml-patch+xml": {
        source: "iana"
      },
      "application/xmpp+xml": {
        source: "iana"
      },
      "application/xop+xml": {
        source: "iana",
        compressible: true,
        extensions: ["xop"]
      },
      "application/xproc+xml": {
        source: "apache",
        extensions: ["xpl"]
      },
      "application/xslt+xml": {
        source: "iana",
        extensions: ["xslt"]
      },
      "application/xspf+xml": {
        source: "apache",
        extensions: ["xspf"]
      },
      "application/xv+xml": {
        source: "iana",
        extensions: ["mxml", "xhvml", "xvml", "xvm"]
      },
      "application/yang": {
        source: "iana",
        extensions: ["yang"]
      },
      "application/yang-data+json": {
        source: "iana",
        compressible: true
      },
      "application/yang-data+xml": {
        source: "iana"
      },
      "application/yang-patch+json": {
        source: "iana",
        compressible: true
      },
      "application/yang-patch+xml": {
        source: "iana"
      },
      "application/yin+xml": {
        source: "iana",
        extensions: ["yin"]
      },
      "application/zip": {
        source: "iana",
        compressible: false,
        extensions: ["zip"]
      },
      "application/zlib": {
        source: "iana"
      },
      "audio/1d-interleaved-parityfec": {
        source: "iana"
      },
      "audio/32kadpcm": {
        source: "iana"
      },
      "audio/3gpp": {
        source: "iana",
        compressible: false,
        extensions: ["3gpp"]
      },
      "audio/3gpp2": {
        source: "iana"
      },
      "audio/ac3": {
        source: "iana"
      },
      "audio/adpcm": {
        source: "apache",
        extensions: ["adp"]
      },
      "audio/amr": {
        source: "iana"
      },
      "audio/amr-wb": {
        source: "iana"
      },
      "audio/amr-wb+": {
        source: "iana"
      },
      "audio/aptx": {
        source: "iana"
      },
      "audio/asc": {
        source: "iana"
      },
      "audio/atrac-advanced-lossless": {
        source: "iana"
      },
      "audio/atrac-x": {
        source: "iana"
      },
      "audio/atrac3": {
        source: "iana"
      },
      "audio/basic": {
        source: "iana",
        compressible: false,
        extensions: ["au", "snd"]
      },
      "audio/bv16": {
        source: "iana"
      },
      "audio/bv32": {
        source: "iana"
      },
      "audio/clearmode": {
        source: "iana"
      },
      "audio/cn": {
        source: "iana"
      },
      "audio/dat12": {
        source: "iana"
      },
      "audio/dls": {
        source: "iana"
      },
      "audio/dsr-es201108": {
        source: "iana"
      },
      "audio/dsr-es202050": {
        source: "iana"
      },
      "audio/dsr-es202211": {
        source: "iana"
      },
      "audio/dsr-es202212": {
        source: "iana"
      },
      "audio/dv": {
        source: "iana"
      },
      "audio/dvi4": {
        source: "iana"
      },
      "audio/eac3": {
        source: "iana"
      },
      "audio/encaprtp": {
        source: "iana"
      },
      "audio/evrc": {
        source: "iana"
      },
      "audio/evrc-qcp": {
        source: "iana"
      },
      "audio/evrc0": {
        source: "iana"
      },
      "audio/evrc1": {
        source: "iana"
      },
      "audio/evrcb": {
        source: "iana"
      },
      "audio/evrcb0": {
        source: "iana"
      },
      "audio/evrcb1": {
        source: "iana"
      },
      "audio/evrcnw": {
        source: "iana"
      },
      "audio/evrcnw0": {
        source: "iana"
      },
      "audio/evrcnw1": {
        source: "iana"
      },
      "audio/evrcwb": {
        source: "iana"
      },
      "audio/evrcwb0": {
        source: "iana"
      },
      "audio/evrcwb1": {
        source: "iana"
      },
      "audio/evs": {
        source: "iana"
      },
      "audio/fwdred": {
        source: "iana"
      },
      "audio/g711-0": {
        source: "iana"
      },
      "audio/g719": {
        source: "iana"
      },
      "audio/g722": {
        source: "iana"
      },
      "audio/g7221": {
        source: "iana"
      },
      "audio/g723": {
        source: "iana"
      },
      "audio/g726-16": {
        source: "iana"
      },
      "audio/g726-24": {
        source: "iana"
      },
      "audio/g726-32": {
        source: "iana"
      },
      "audio/g726-40": {
        source: "iana"
      },
      "audio/g728": {
        source: "iana"
      },
      "audio/g729": {
        source: "iana"
      },
      "audio/g7291": {
        source: "iana"
      },
      "audio/g729d": {
        source: "iana"
      },
      "audio/g729e": {
        source: "iana"
      },
      "audio/gsm": {
        source: "iana"
      },
      "audio/gsm-efr": {
        source: "iana"
      },
      "audio/gsm-hr-08": {
        source: "iana"
      },
      "audio/ilbc": {
        source: "iana"
      },
      "audio/ip-mr_v2.5": {
        source: "iana"
      },
      "audio/isac": {
        source: "apache"
      },
      "audio/l16": {
        source: "iana"
      },
      "audio/l20": {
        source: "iana"
      },
      "audio/l24": {
        source: "iana",
        compressible: false
      },
      "audio/l8": {
        source: "iana"
      },
      "audio/lpc": {
        source: "iana"
      },
      "audio/melp": {
        source: "iana"
      },
      "audio/melp1200": {
        source: "iana"
      },
      "audio/melp2400": {
        source: "iana"
      },
      "audio/melp600": {
        source: "iana"
      },
      "audio/midi": {
        source: "apache",
        extensions: ["mid", "midi", "kar", "rmi"]
      },
      "audio/mobile-xmf": {
        source: "iana"
      },
      "audio/mp3": {
        compressible: false,
        extensions: ["mp3"]
      },
      "audio/mp4": {
        source: "iana",
        compressible: false,
        extensions: ["m4a", "mp4a"]
      },
      "audio/mp4a-latm": {
        source: "iana"
      },
      "audio/mpa": {
        source: "iana"
      },
      "audio/mpa-robust": {
        source: "iana"
      },
      "audio/mpeg": {
        source: "iana",
        compressible: false,
        extensions: ["mpga", "mp2", "mp2a", "mp3", "m2a", "m3a"]
      },
      "audio/mpeg4-generic": {
        source: "iana"
      },
      "audio/musepack": {
        source: "apache"
      },
      "audio/ogg": {
        source: "iana",
        compressible: false,
        extensions: ["oga", "ogg", "spx"]
      },
      "audio/opus": {
        source: "iana"
      },
      "audio/parityfec": {
        source: "iana"
      },
      "audio/pcma": {
        source: "iana"
      },
      "audio/pcma-wb": {
        source: "iana"
      },
      "audio/pcmu": {
        source: "iana"
      },
      "audio/pcmu-wb": {
        source: "iana"
      },
      "audio/prs.sid": {
        source: "iana"
      },
      "audio/qcelp": {
        source: "iana"
      },
      "audio/raptorfec": {
        source: "iana"
      },
      "audio/red": {
        source: "iana"
      },
      "audio/rtp-enc-aescm128": {
        source: "iana"
      },
      "audio/rtp-midi": {
        source: "iana"
      },
      "audio/rtploopback": {
        source: "iana"
      },
      "audio/rtx": {
        source: "iana"
      },
      "audio/s3m": {
        source: "apache",
        extensions: ["s3m"]
      },
      "audio/silk": {
        source: "apache",
        extensions: ["sil"]
      },
      "audio/smv": {
        source: "iana"
      },
      "audio/smv-qcp": {
        source: "iana"
      },
      "audio/smv0": {
        source: "iana"
      },
      "audio/sp-midi": {
        source: "iana"
      },
      "audio/speex": {
        source: "iana"
      },
      "audio/t140c": {
        source: "iana"
      },
      "audio/t38": {
        source: "iana"
      },
      "audio/telephone-event": {
        source: "iana"
      },
      "audio/tone": {
        source: "iana"
      },
      "audio/uemclip": {
        source: "iana"
      },
      "audio/ulpfec": {
        source: "iana"
      },
      "audio/vdvi": {
        source: "iana"
      },
      "audio/vmr-wb": {
        source: "iana"
      },
      "audio/vnd.3gpp.iufp": {
        source: "iana"
      },
      "audio/vnd.4sb": {
        source: "iana"
      },
      "audio/vnd.audiokoz": {
        source: "iana"
      },
      "audio/vnd.celp": {
        source: "iana"
      },
      "audio/vnd.cisco.nse": {
        source: "iana"
      },
      "audio/vnd.cmles.radio-events": {
        source: "iana"
      },
      "audio/vnd.cns.anp1": {
        source: "iana"
      },
      "audio/vnd.cns.inf1": {
        source: "iana"
      },
      "audio/vnd.dece.audio": {
        source: "iana",
        extensions: ["uva", "uvva"]
      },
      "audio/vnd.digital-winds": {
        source: "iana",
        extensions: ["eol"]
      },
      "audio/vnd.dlna.adts": {
        source: "iana"
      },
      "audio/vnd.dolby.heaac.1": {
        source: "iana"
      },
      "audio/vnd.dolby.heaac.2": {
        source: "iana"
      },
      "audio/vnd.dolby.mlp": {
        source: "iana"
      },
      "audio/vnd.dolby.mps": {
        source: "iana"
      },
      "audio/vnd.dolby.pl2": {
        source: "iana"
      },
      "audio/vnd.dolby.pl2x": {
        source: "iana"
      },
      "audio/vnd.dolby.pl2z": {
        source: "iana"
      },
      "audio/vnd.dolby.pulse.1": {
        source: "iana"
      },
      "audio/vnd.dra": {
        source: "iana",
        extensions: ["dra"]
      },
      "audio/vnd.dts": {
        source: "iana",
        extensions: ["dts"]
      },
      "audio/vnd.dts.hd": {
        source: "iana",
        extensions: ["dtshd"]
      },
      "audio/vnd.dvb.file": {
        source: "iana"
      },
      "audio/vnd.everad.plj": {
        source: "iana"
      },
      "audio/vnd.hns.audio": {
        source: "iana"
      },
      "audio/vnd.lucent.voice": {
        source: "iana",
        extensions: ["lvp"]
      },
      "audio/vnd.ms-playready.media.pya": {
        source: "iana",
        extensions: ["pya"]
      },
      "audio/vnd.nokia.mobile-xmf": {
        source: "iana"
      },
      "audio/vnd.nortel.vbk": {
        source: "iana"
      },
      "audio/vnd.nuera.ecelp4800": {
        source: "iana",
        extensions: ["ecelp4800"]
      },
      "audio/vnd.nuera.ecelp7470": {
        source: "iana",
        extensions: ["ecelp7470"]
      },
      "audio/vnd.nuera.ecelp9600": {
        source: "iana",
        extensions: ["ecelp9600"]
      },
      "audio/vnd.octel.sbc": {
        source: "iana"
      },
      "audio/vnd.presonus.multitrack": {
        source: "iana"
      },
      "audio/vnd.qcelp": {
        source: "iana"
      },
      "audio/vnd.rhetorex.32kadpcm": {
        source: "iana"
      },
      "audio/vnd.rip": {
        source: "iana",
        extensions: ["rip"]
      },
      "audio/vnd.rn-realaudio": {
        compressible: false
      },
      "audio/vnd.sealedmedia.softseal.mpeg": {
        source: "iana"
      },
      "audio/vnd.vmx.cvsd": {
        source: "iana"
      },
      "audio/vnd.wave": {
        compressible: false
      },
      "audio/vorbis": {
        source: "iana",
        compressible: false
      },
      "audio/vorbis-config": {
        source: "iana"
      },
      "audio/wav": {
        compressible: false,
        extensions: ["wav"]
      },
      "audio/wave": {
        compressible: false,
        extensions: ["wav"]
      },
      "audio/webm": {
        source: "apache",
        compressible: false,
        extensions: ["weba"]
      },
      "audio/x-aac": {
        source: "apache",
        compressible: false,
        extensions: ["aac"]
      },
      "audio/x-aiff": {
        source: "apache",
        extensions: ["aif", "aiff", "aifc"]
      },
      "audio/x-caf": {
        source: "apache",
        compressible: false,
        extensions: ["caf"]
      },
      "audio/x-flac": {
        source: "apache",
        extensions: ["flac"]
      },
      "audio/x-m4a": {
        source: "nginx",
        extensions: ["m4a"]
      },
      "audio/x-matroska": {
        source: "apache",
        extensions: ["mka"]
      },
      "audio/x-mpegurl": {
        source: "apache",
        extensions: ["m3u"]
      },
      "audio/x-ms-wax": {
        source: "apache",
        extensions: ["wax"]
      },
      "audio/x-ms-wma": {
        source: "apache",
        extensions: ["wma"]
      },
      "audio/x-pn-realaudio": {
        source: "apache",
        extensions: ["ram", "ra"]
      },
      "audio/x-pn-realaudio-plugin": {
        source: "apache",
        extensions: ["rmp"]
      },
      "audio/x-realaudio": {
        source: "nginx",
        extensions: ["ra"]
      },
      "audio/x-tta": {
        source: "apache"
      },
      "audio/x-wav": {
        source: "apache",
        extensions: ["wav"]
      },
      "audio/xm": {
        source: "apache",
        extensions: ["xm"]
      },
      "chemical/x-cdx": {
        source: "apache",
        extensions: ["cdx"]
      },
      "chemical/x-cif": {
        source: "apache",
        extensions: ["cif"]
      },
      "chemical/x-cmdf": {
        source: "apache",
        extensions: ["cmdf"]
      },
      "chemical/x-cml": {
        source: "apache",
        extensions: ["cml"]
      },
      "chemical/x-csml": {
        source: "apache",
        extensions: ["csml"]
      },
      "chemical/x-pdb": {
        source: "apache"
      },
      "chemical/x-xyz": {
        source: "apache",
        extensions: ["xyz"]
      },
      "font/collection": {
        source: "iana",
        extensions: ["ttc"]
      },
      "font/otf": {
        source: "iana",
        compressible: true,
        extensions: ["otf"]
      },
      "font/sfnt": {
        source: "iana"
      },
      "font/ttf": {
        source: "iana",
        extensions: ["ttf"]
      },
      "font/woff": {
        source: "iana",
        extensions: ["woff"]
      },
      "font/woff2": {
        source: "iana",
        extensions: ["woff2"]
      },
      "image/aces": {
        source: "iana"
      },
      "image/apng": {
        compressible: false,
        extensions: ["apng"]
      },
      "image/bmp": {
        source: "iana",
        compressible: true,
        extensions: ["bmp"]
      },
      "image/cgm": {
        source: "iana",
        extensions: ["cgm"]
      },
      "image/dicom-rle": {
        source: "iana"
      },
      "image/emf": {
        source: "iana"
      },
      "image/fits": {
        source: "iana"
      },
      "image/g3fax": {
        source: "iana",
        extensions: ["g3"]
      },
      "image/gif": {
        source: "iana",
        compressible: false,
        extensions: ["gif"]
      },
      "image/ief": {
        source: "iana",
        extensions: ["ief"]
      },
      "image/jls": {
        source: "iana"
      },
      "image/jp2": {
        source: "iana",
        compressible: false,
        extensions: ["jp2", "jpg2"]
      },
      "image/jpeg": {
        source: "iana",
        compressible: false,
        extensions: ["jpeg", "jpg", "jpe"]
      },
      "image/jpm": {
        source: "iana",
        compressible: false,
        extensions: ["jpm"]
      },
      "image/jpx": {
        source: "iana",
        compressible: false,
        extensions: ["jpx", "jpf"]
      },
      "image/ktx": {
        source: "iana",
        extensions: ["ktx"]
      },
      "image/naplps": {
        source: "iana"
      },
      "image/pjpeg": {
        compressible: false
      },
      "image/png": {
        source: "iana",
        compressible: false,
        extensions: ["png"]
      },
      "image/prs.btif": {
        source: "iana",
        extensions: ["btif"]
      },
      "image/prs.pti": {
        source: "iana"
      },
      "image/pwg-raster": {
        source: "iana"
      },
      "image/sgi": {
        source: "apache",
        extensions: ["sgi"]
      },
      "image/svg+xml": {
        source: "iana",
        compressible: true,
        extensions: ["svg", "svgz"]
      },
      "image/t38": {
        source: "iana"
      },
      "image/tiff": {
        source: "iana",
        compressible: false,
        extensions: ["tiff", "tif"]
      },
      "image/tiff-fx": {
        source: "iana"
      },
      "image/vnd.adobe.photoshop": {
        source: "iana",
        compressible: true,
        extensions: ["psd"]
      },
      "image/vnd.airzip.accelerator.azv": {
        source: "iana"
      },
      "image/vnd.cns.inf2": {
        source: "iana"
      },
      "image/vnd.dece.graphic": {
        source: "iana",
        extensions: ["uvi", "uvvi", "uvg", "uvvg"]
      },
      "image/vnd.djvu": {
        source: "iana",
        extensions: ["djvu", "djv"]
      },
      "image/vnd.dvb.subtitle": {
        source: "iana",
        extensions: ["sub"]
      },
      "image/vnd.dwg": {
        source: "iana",
        extensions: ["dwg"]
      },
      "image/vnd.dxf": {
        source: "iana",
        extensions: ["dxf"]
      },
      "image/vnd.fastbidsheet": {
        source: "iana",
        extensions: ["fbs"]
      },
      "image/vnd.fpx": {
        source: "iana",
        extensions: ["fpx"]
      },
      "image/vnd.fst": {
        source: "iana",
        extensions: ["fst"]
      },
      "image/vnd.fujixerox.edmics-mmr": {
        source: "iana",
        extensions: ["mmr"]
      },
      "image/vnd.fujixerox.edmics-rlc": {
        source: "iana",
        extensions: ["rlc"]
      },
      "image/vnd.globalgraphics.pgb": {
        source: "iana"
      },
      "image/vnd.microsoft.icon": {
        source: "iana"
      },
      "image/vnd.mix": {
        source: "iana"
      },
      "image/vnd.mozilla.apng": {
        source: "iana"
      },
      "image/vnd.ms-modi": {
        source: "iana",
        extensions: ["mdi"]
      },
      "image/vnd.ms-photo": {
        source: "apache",
        extensions: ["wdp"]
      },
      "image/vnd.net-fpx": {
        source: "iana",
        extensions: ["npx"]
      },
      "image/vnd.radiance": {
        source: "iana"
      },
      "image/vnd.sealed.png": {
        source: "iana"
      },
      "image/vnd.sealedmedia.softseal.gif": {
        source: "iana"
      },
      "image/vnd.sealedmedia.softseal.jpg": {
        source: "iana"
      },
      "image/vnd.svf": {
        source: "iana"
      },
      "image/vnd.tencent.tap": {
        source: "iana"
      },
      "image/vnd.valve.source.texture": {
        source: "iana"
      },
      "image/vnd.wap.wbmp": {
        source: "iana",
        extensions: ["wbmp"]
      },
      "image/vnd.xiff": {
        source: "iana",
        extensions: ["xif"]
      },
      "image/vnd.zbrush.pcx": {
        source: "iana"
      },
      "image/webp": {
        source: "apache",
        extensions: ["webp"]
      },
      "image/wmf": {
        source: "iana"
      },
      "image/x-3ds": {
        source: "apache",
        extensions: ["3ds"]
      },
      "image/x-cmu-raster": {
        source: "apache",
        extensions: ["ras"]
      },
      "image/x-cmx": {
        source: "apache",
        extensions: ["cmx"]
      },
      "image/x-freehand": {
        source: "apache",
        extensions: ["fh", "fhc", "fh4", "fh5", "fh7"]
      },
      "image/x-icon": {
        source: "apache",
        compressible: true,
        extensions: ["ico"]
      },
      "image/x-jng": {
        source: "nginx",
        extensions: ["jng"]
      },
      "image/x-mrsid-image": {
        source: "apache",
        extensions: ["sid"]
      },
      "image/x-ms-bmp": {
        source: "nginx",
        compressible: true,
        extensions: ["bmp"]
      },
      "image/x-pcx": {
        source: "apache",
        extensions: ["pcx"]
      },
      "image/x-pict": {
        source: "apache",
        extensions: ["pic", "pct"]
      },
      "image/x-portable-anymap": {
        source: "apache",
        extensions: ["pnm"]
      },
      "image/x-portable-bitmap": {
        source: "apache",
        extensions: ["pbm"]
      },
      "image/x-portable-graymap": {
        source: "apache",
        extensions: ["pgm"]
      },
      "image/x-portable-pixmap": {
        source: "apache",
        extensions: ["ppm"]
      },
      "image/x-rgb": {
        source: "apache",
        extensions: ["rgb"]
      },
      "image/x-tga": {
        source: "apache",
        extensions: ["tga"]
      },
      "image/x-xbitmap": {
        source: "apache",
        extensions: ["xbm"]
      },
      "image/x-xcf": {
        compressible: false
      },
      "image/x-xpixmap": {
        source: "apache",
        extensions: ["xpm"]
      },
      "image/x-xwindowdump": {
        source: "apache",
        extensions: ["xwd"]
      },
      "message/cpim": {
        source: "iana"
      },
      "message/delivery-status": {
        source: "iana"
      },
      "message/disposition-notification": {
        source: "iana",
        extensions: [
          "disposition-notification"
        ]
      },
      "message/external-body": {
        source: "iana"
      },
      "message/feedback-report": {
        source: "iana"
      },
      "message/global": {
        source: "iana",
        extensions: ["u8msg"]
      },
      "message/global-delivery-status": {
        source: "iana",
        extensions: ["u8dsn"]
      },
      "message/global-disposition-notification": {
        source: "iana",
        extensions: ["u8mdn"]
      },
      "message/global-headers": {
        source: "iana",
        extensions: ["u8hdr"]
      },
      "message/http": {
        source: "iana",
        compressible: false
      },
      "message/imdn+xml": {
        source: "iana",
        compressible: true
      },
      "message/news": {
        source: "iana"
      },
      "message/partial": {
        source: "iana",
        compressible: false
      },
      "message/rfc822": {
        source: "iana",
        compressible: true,
        extensions: ["eml", "mime"]
      },
      "message/s-http": {
        source: "iana"
      },
      "message/sip": {
        source: "iana"
      },
      "message/sipfrag": {
        source: "iana"
      },
      "message/tracking-status": {
        source: "iana"
      },
      "message/vnd.si.simp": {
        source: "iana"
      },
      "message/vnd.wfa.wsc": {
        source: "iana",
        extensions: ["wsc"]
      },
      "model/3mf": {
        source: "iana"
      },
      "model/gltf+json": {
        source: "iana",
        compressible: true,
        extensions: ["gltf"]
      },
      "model/gltf-binary": {
        source: "iana",
        compressible: true,
        extensions: ["glb"]
      },
      "model/iges": {
        source: "iana",
        compressible: false,
        extensions: ["igs", "iges"]
      },
      "model/mesh": {
        source: "iana",
        compressible: false,
        extensions: ["msh", "mesh", "silo"]
      },
      "model/vnd.collada+xml": {
        source: "iana",
        extensions: ["dae"]
      },
      "model/vnd.dwf": {
        source: "iana",
        extensions: ["dwf"]
      },
      "model/vnd.flatland.3dml": {
        source: "iana"
      },
      "model/vnd.gdl": {
        source: "iana",
        extensions: ["gdl"]
      },
      "model/vnd.gs-gdl": {
        source: "apache"
      },
      "model/vnd.gs.gdl": {
        source: "iana"
      },
      "model/vnd.gtw": {
        source: "iana",
        extensions: ["gtw"]
      },
      "model/vnd.moml+xml": {
        source: "iana"
      },
      "model/vnd.mts": {
        source: "iana",
        extensions: ["mts"]
      },
      "model/vnd.opengex": {
        source: "iana"
      },
      "model/vnd.parasolid.transmit.binary": {
        source: "iana"
      },
      "model/vnd.parasolid.transmit.text": {
        source: "iana"
      },
      "model/vnd.rosette.annotated-data-model": {
        source: "iana"
      },
      "model/vnd.valve.source.compiled-map": {
        source: "iana"
      },
      "model/vnd.vtu": {
        source: "iana",
        extensions: ["vtu"]
      },
      "model/vrml": {
        source: "iana",
        compressible: false,
        extensions: ["wrl", "vrml"]
      },
      "model/x3d+binary": {
        source: "apache",
        compressible: false,
        extensions: ["x3db", "x3dbz"]
      },
      "model/x3d+fastinfoset": {
        source: "iana"
      },
      "model/x3d+vrml": {
        source: "apache",
        compressible: false,
        extensions: ["x3dv", "x3dvz"]
      },
      "model/x3d+xml": {
        source: "iana",
        compressible: true,
        extensions: ["x3d", "x3dz"]
      },
      "model/x3d-vrml": {
        source: "iana"
      },
      "multipart/alternative": {
        source: "iana",
        compressible: false
      },
      "multipart/appledouble": {
        source: "iana"
      },
      "multipart/byteranges": {
        source: "iana"
      },
      "multipart/digest": {
        source: "iana"
      },
      "multipart/encrypted": {
        source: "iana",
        compressible: false
      },
      "multipart/form-data": {
        source: "iana",
        compressible: false
      },
      "multipart/header-set": {
        source: "iana"
      },
      "multipart/mixed": {
        source: "iana",
        compressible: false
      },
      "multipart/multilingual": {
        source: "iana"
      },
      "multipart/parallel": {
        source: "iana"
      },
      "multipart/related": {
        source: "iana",
        compressible: false
      },
      "multipart/report": {
        source: "iana"
      },
      "multipart/signed": {
        source: "iana",
        compressible: false
      },
      "multipart/vnd.bint.med-plus": {
        source: "iana"
      },
      "multipart/voice-message": {
        source: "iana"
      },
      "multipart/x-mixed-replace": {
        source: "iana"
      },
      "text/1d-interleaved-parityfec": {
        source: "iana"
      },
      "text/cache-manifest": {
        source: "iana",
        compressible: true,
        extensions: ["appcache", "manifest"]
      },
      "text/calendar": {
        source: "iana",
        extensions: ["ics", "ifb"]
      },
      "text/calender": {
        compressible: true
      },
      "text/cmd": {
        compressible: true
      },
      "text/coffeescript": {
        extensions: ["coffee", "litcoffee"]
      },
      "text/css": {
        source: "iana",
        charset: "UTF-8",
        compressible: true,
        extensions: ["css"]
      },
      "text/csv": {
        source: "iana",
        compressible: true,
        extensions: ["csv"]
      },
      "text/csv-schema": {
        source: "iana"
      },
      "text/directory": {
        source: "iana"
      },
      "text/dns": {
        source: "iana"
      },
      "text/ecmascript": {
        source: "iana"
      },
      "text/encaprtp": {
        source: "iana"
      },
      "text/enriched": {
        source: "iana"
      },
      "text/fwdred": {
        source: "iana"
      },
      "text/grammar-ref-list": {
        source: "iana"
      },
      "text/html": {
        source: "iana",
        compressible: true,
        extensions: ["html", "htm", "shtml"]
      },
      "text/jade": {
        extensions: ["jade"]
      },
      "text/javascript": {
        source: "iana",
        compressible: true
      },
      "text/jcr-cnd": {
        source: "iana"
      },
      "text/jsx": {
        compressible: true,
        extensions: ["jsx"]
      },
      "text/less": {
        extensions: ["less"]
      },
      "text/markdown": {
        source: "iana",
        compressible: true,
        extensions: ["markdown", "md"]
      },
      "text/mathml": {
        source: "nginx",
        extensions: ["mml"]
      },
      "text/mizar": {
        source: "iana"
      },
      "text/n3": {
        source: "iana",
        compressible: true,
        extensions: ["n3"]
      },
      "text/parameters": {
        source: "iana"
      },
      "text/parityfec": {
        source: "iana"
      },
      "text/plain": {
        source: "iana",
        compressible: true,
        extensions: ["txt", "text", "conf", "def", "list", "log", "in", "ini"]
      },
      "text/provenance-notation": {
        source: "iana"
      },
      "text/prs.fallenstein.rst": {
        source: "iana"
      },
      "text/prs.lines.tag": {
        source: "iana",
        extensions: ["dsc"]
      },
      "text/prs.prop.logic": {
        source: "iana"
      },
      "text/raptorfec": {
        source: "iana"
      },
      "text/red": {
        source: "iana"
      },
      "text/rfc822-headers": {
        source: "iana"
      },
      "text/richtext": {
        source: "iana",
        compressible: true,
        extensions: ["rtx"]
      },
      "text/rtf": {
        source: "iana",
        compressible: true,
        extensions: ["rtf"]
      },
      "text/rtp-enc-aescm128": {
        source: "iana"
      },
      "text/rtploopback": {
        source: "iana"
      },
      "text/rtx": {
        source: "iana"
      },
      "text/sgml": {
        source: "iana",
        extensions: ["sgml", "sgm"]
      },
      "text/shex": {
        extensions: ["shex"]
      },
      "text/slim": {
        extensions: ["slim", "slm"]
      },
      "text/strings": {
        source: "iana"
      },
      "text/stylus": {
        extensions: ["stylus", "styl"]
      },
      "text/t140": {
        source: "iana"
      },
      "text/tab-separated-values": {
        source: "iana",
        compressible: true,
        extensions: ["tsv"]
      },
      "text/troff": {
        source: "iana",
        extensions: ["t", "tr", "roff", "man", "me", "ms"]
      },
      "text/turtle": {
        source: "iana",
        extensions: ["ttl"]
      },
      "text/ulpfec": {
        source: "iana"
      },
      "text/uri-list": {
        source: "iana",
        compressible: true,
        extensions: ["uri", "uris", "urls"]
      },
      "text/vcard": {
        source: "iana",
        compressible: true,
        extensions: ["vcard"]
      },
      "text/vnd.a": {
        source: "iana"
      },
      "text/vnd.abc": {
        source: "iana"
      },
      "text/vnd.ascii-art": {
        source: "iana"
      },
      "text/vnd.curl": {
        source: "iana",
        extensions: ["curl"]
      },
      "text/vnd.curl.dcurl": {
        source: "apache",
        extensions: ["dcurl"]
      },
      "text/vnd.curl.mcurl": {
        source: "apache",
        extensions: ["mcurl"]
      },
      "text/vnd.curl.scurl": {
        source: "apache",
        extensions: ["scurl"]
      },
      "text/vnd.debian.copyright": {
        source: "iana"
      },
      "text/vnd.dmclientscript": {
        source: "iana"
      },
      "text/vnd.dvb.subtitle": {
        source: "iana",
        extensions: ["sub"]
      },
      "text/vnd.esmertec.theme-descriptor": {
        source: "iana"
      },
      "text/vnd.fly": {
        source: "iana",
        extensions: ["fly"]
      },
      "text/vnd.fmi.flexstor": {
        source: "iana",
        extensions: ["flx"]
      },
      "text/vnd.graphviz": {
        source: "iana",
        extensions: ["gv"]
      },
      "text/vnd.in3d.3dml": {
        source: "iana",
        extensions: ["3dml"]
      },
      "text/vnd.in3d.spot": {
        source: "iana",
        extensions: ["spot"]
      },
      "text/vnd.iptc.newsml": {
        source: "iana"
      },
      "text/vnd.iptc.nitf": {
        source: "iana"
      },
      "text/vnd.latex-z": {
        source: "iana"
      },
      "text/vnd.motorola.reflex": {
        source: "iana"
      },
      "text/vnd.ms-mediapackage": {
        source: "iana"
      },
      "text/vnd.net2phone.commcenter.command": {
        source: "iana"
      },
      "text/vnd.radisys.msml-basic-layout": {
        source: "iana"
      },
      "text/vnd.si.uricatalogue": {
        source: "iana"
      },
      "text/vnd.sun.j2me.app-descriptor": {
        source: "iana",
        extensions: ["jad"]
      },
      "text/vnd.trolltech.linguist": {
        source: "iana"
      },
      "text/vnd.wap.si": {
        source: "iana"
      },
      "text/vnd.wap.sl": {
        source: "iana"
      },
      "text/vnd.wap.wml": {
        source: "iana",
        extensions: ["wml"]
      },
      "text/vnd.wap.wmlscript": {
        source: "iana",
        extensions: ["wmls"]
      },
      "text/vtt": {
        charset: "UTF-8",
        compressible: true,
        extensions: ["vtt"]
      },
      "text/x-asm": {
        source: "apache",
        extensions: ["s", "asm"]
      },
      "text/x-c": {
        source: "apache",
        extensions: ["c", "cc", "cxx", "cpp", "h", "hh", "dic"]
      },
      "text/x-component": {
        source: "nginx",
        extensions: ["htc"]
      },
      "text/x-fortran": {
        source: "apache",
        extensions: ["f", "for", "f77", "f90"]
      },
      "text/x-gwt-rpc": {
        compressible: true
      },
      "text/x-handlebars-template": {
        extensions: ["hbs"]
      },
      "text/x-java-source": {
        source: "apache",
        extensions: ["java"]
      },
      "text/x-jquery-tmpl": {
        compressible: true
      },
      "text/x-lua": {
        extensions: ["lua"]
      },
      "text/x-markdown": {
        compressible: true,
        extensions: ["mkd"]
      },
      "text/x-nfo": {
        source: "apache",
        extensions: ["nfo"]
      },
      "text/x-opml": {
        source: "apache",
        extensions: ["opml"]
      },
      "text/x-org": {
        compressible: true,
        extensions: ["org"]
      },
      "text/x-pascal": {
        source: "apache",
        extensions: ["p", "pas"]
      },
      "text/x-processing": {
        compressible: true,
        extensions: ["pde"]
      },
      "text/x-sass": {
        extensions: ["sass"]
      },
      "text/x-scss": {
        extensions: ["scss"]
      },
      "text/x-setext": {
        source: "apache",
        extensions: ["etx"]
      },
      "text/x-sfv": {
        source: "apache",
        extensions: ["sfv"]
      },
      "text/x-suse-ymp": {
        compressible: true,
        extensions: ["ymp"]
      },
      "text/x-uuencode": {
        source: "apache",
        extensions: ["uu"]
      },
      "text/x-vcalendar": {
        source: "apache",
        extensions: ["vcs"]
      },
      "text/x-vcard": {
        source: "apache",
        extensions: ["vcf"]
      },
      "text/xml": {
        source: "iana",
        compressible: true,
        extensions: ["xml"]
      },
      "text/xml-external-parsed-entity": {
        source: "iana"
      },
      "text/yaml": {
        extensions: ["yaml", "yml"]
      },
      "video/1d-interleaved-parityfec": {
        source: "iana"
      },
      "video/3gpp": {
        source: "iana",
        extensions: ["3gp", "3gpp"]
      },
      "video/3gpp-tt": {
        source: "iana"
      },
      "video/3gpp2": {
        source: "iana",
        extensions: ["3g2"]
      },
      "video/bmpeg": {
        source: "iana"
      },
      "video/bt656": {
        source: "iana"
      },
      "video/celb": {
        source: "iana"
      },
      "video/dv": {
        source: "iana"
      },
      "video/encaprtp": {
        source: "iana"
      },
      "video/h261": {
        source: "iana",
        extensions: ["h261"]
      },
      "video/h263": {
        source: "iana",
        extensions: ["h263"]
      },
      "video/h263-1998": {
        source: "iana"
      },
      "video/h263-2000": {
        source: "iana"
      },
      "video/h264": {
        source: "iana",
        extensions: ["h264"]
      },
      "video/h264-rcdo": {
        source: "iana"
      },
      "video/h264-svc": {
        source: "iana"
      },
      "video/h265": {
        source: "iana"
      },
      "video/iso.segment": {
        source: "iana"
      },
      "video/jpeg": {
        source: "iana",
        extensions: ["jpgv"]
      },
      "video/jpeg2000": {
        source: "iana"
      },
      "video/jpm": {
        source: "apache",
        extensions: ["jpm", "jpgm"]
      },
      "video/mj2": {
        source: "iana",
        extensions: ["mj2", "mjp2"]
      },
      "video/mp1s": {
        source: "iana"
      },
      "video/mp2p": {
        source: "iana"
      },
      "video/mp2t": {
        source: "iana",
        extensions: ["ts"]
      },
      "video/mp4": {
        source: "iana",
        compressible: false,
        extensions: ["mp4", "mp4v", "mpg4"]
      },
      "video/mp4v-es": {
        source: "iana"
      },
      "video/mpeg": {
        source: "iana",
        compressible: false,
        extensions: ["mpeg", "mpg", "mpe", "m1v", "m2v"]
      },
      "video/mpeg4-generic": {
        source: "iana"
      },
      "video/mpv": {
        source: "iana"
      },
      "video/nv": {
        source: "iana"
      },
      "video/ogg": {
        source: "iana",
        compressible: false,
        extensions: ["ogv"]
      },
      "video/parityfec": {
        source: "iana"
      },
      "video/pointer": {
        source: "iana"
      },
      "video/quicktime": {
        source: "iana",
        compressible: false,
        extensions: ["qt", "mov"]
      },
      "video/raptorfec": {
        source: "iana"
      },
      "video/raw": {
        source: "iana"
      },
      "video/rtp-enc-aescm128": {
        source: "iana"
      },
      "video/rtploopback": {
        source: "iana"
      },
      "video/rtx": {
        source: "iana"
      },
      "video/smpte291": {
        source: "iana"
      },
      "video/smpte292m": {
        source: "iana"
      },
      "video/ulpfec": {
        source: "iana"
      },
      "video/vc1": {
        source: "iana"
      },
      "video/vnd.cctv": {
        source: "iana"
      },
      "video/vnd.dece.hd": {
        source: "iana",
        extensions: ["uvh", "uvvh"]
      },
      "video/vnd.dece.mobile": {
        source: "iana",
        extensions: ["uvm", "uvvm"]
      },
      "video/vnd.dece.mp4": {
        source: "iana"
      },
      "video/vnd.dece.pd": {
        source: "iana",
        extensions: ["uvp", "uvvp"]
      },
      "video/vnd.dece.sd": {
        source: "iana",
        extensions: ["uvs", "uvvs"]
      },
      "video/vnd.dece.video": {
        source: "iana",
        extensions: ["uvv", "uvvv"]
      },
      "video/vnd.directv.mpeg": {
        source: "iana"
      },
      "video/vnd.directv.mpeg-tts": {
        source: "iana"
      },
      "video/vnd.dlna.mpeg-tts": {
        source: "iana"
      },
      "video/vnd.dvb.file": {
        source: "iana",
        extensions: ["dvb"]
      },
      "video/vnd.fvt": {
        source: "iana",
        extensions: ["fvt"]
      },
      "video/vnd.hns.video": {
        source: "iana"
      },
      "video/vnd.iptvforum.1dparityfec-1010": {
        source: "iana"
      },
      "video/vnd.iptvforum.1dparityfec-2005": {
        source: "iana"
      },
      "video/vnd.iptvforum.2dparityfec-1010": {
        source: "iana"
      },
      "video/vnd.iptvforum.2dparityfec-2005": {
        source: "iana"
      },
      "video/vnd.iptvforum.ttsavc": {
        source: "iana"
      },
      "video/vnd.iptvforum.ttsmpeg2": {
        source: "iana"
      },
      "video/vnd.motorola.video": {
        source: "iana"
      },
      "video/vnd.motorola.videop": {
        source: "iana"
      },
      "video/vnd.mpegurl": {
        source: "iana",
        extensions: ["mxu", "m4u"]
      },
      "video/vnd.ms-playready.media.pyv": {
        source: "iana",
        extensions: ["pyv"]
      },
      "video/vnd.nokia.interleaved-multimedia": {
        source: "iana"
      },
      "video/vnd.nokia.mp4vr": {
        source: "iana"
      },
      "video/vnd.nokia.videovoip": {
        source: "iana"
      },
      "video/vnd.objectvideo": {
        source: "iana"
      },
      "video/vnd.radgamettools.bink": {
        source: "iana"
      },
      "video/vnd.radgamettools.smacker": {
        source: "iana"
      },
      "video/vnd.sealed.mpeg1": {
        source: "iana"
      },
      "video/vnd.sealed.mpeg4": {
        source: "iana"
      },
      "video/vnd.sealed.swf": {
        source: "iana"
      },
      "video/vnd.sealedmedia.softseal.mov": {
        source: "iana"
      },
      "video/vnd.uvvu.mp4": {
        source: "iana",
        extensions: ["uvu", "uvvu"]
      },
      "video/vnd.vivo": {
        source: "iana",
        extensions: ["viv"]
      },
      "video/vp8": {
        source: "iana"
      },
      "video/webm": {
        source: "apache",
        compressible: false,
        extensions: ["webm"]
      },
      "video/x-f4v": {
        source: "apache",
        extensions: ["f4v"]
      },
      "video/x-fli": {
        source: "apache",
        extensions: ["fli"]
      },
      "video/x-flv": {
        source: "apache",
        compressible: false,
        extensions: ["flv"]
      },
      "video/x-m4v": {
        source: "apache",
        extensions: ["m4v"]
      },
      "video/x-matroska": {
        source: "apache",
        compressible: false,
        extensions: ["mkv", "mk3d", "mks"]
      },
      "video/x-mng": {
        source: "apache",
        extensions: ["mng"]
      },
      "video/x-ms-asf": {
        source: "apache",
        extensions: ["asf", "asx"]
      },
      "video/x-ms-vob": {
        source: "apache",
        extensions: ["vob"]
      },
      "video/x-ms-wm": {
        source: "apache",
        extensions: ["wm"]
      },
      "video/x-ms-wmv": {
        source: "apache",
        compressible: false,
        extensions: ["wmv"]
      },
      "video/x-ms-wmx": {
        source: "apache",
        extensions: ["wmx"]
      },
      "video/x-ms-wvx": {
        source: "apache",
        extensions: ["wvx"]
      },
      "video/x-msvideo": {
        source: "apache",
        extensions: ["avi"]
      },
      "video/x-sgi-movie": {
        source: "apache",
        extensions: ["movie"]
      },
      "video/x-smv": {
        source: "apache",
        extensions: ["smv"]
      },
      "x-conference/x-cooltalk": {
        source: "apache",
        extensions: ["ice"]
      },
      "x-shader/x-fragment": {
        compressible: true
      },
      "x-shader/x-vertex": {
        compressible: true
      }
    };
  }
});

// node_modules/serve-handler/node_modules/mime-db/index.js
var require_mime_db = __commonJS({
  "node_modules/serve-handler/node_modules/mime-db/index.js"(exports2, module2) {
    module2.exports = require_db();
  }
});

// node_modules/serve-handler/node_modules/mime-types/index.js
var require_mime_types = __commonJS({
  "node_modules/serve-handler/node_modules/mime-types/index.js"(exports2) {
    "use strict";
    var db = require_mime_db();
    var extname = require("path").extname;
    var EXTRACT_TYPE_REGEXP = /^\s*([^;\s]*)(?:;|\s|$)/;
    var TEXT_TYPE_REGEXP = /^text\//i;
    exports2.charset = charset;
    exports2.charsets = { lookup: charset };
    exports2.contentType = contentType;
    exports2.extension = extension;
    exports2.extensions = /* @__PURE__ */ Object.create(null);
    exports2.lookup = lookup;
    exports2.types = /* @__PURE__ */ Object.create(null);
    populateMaps(exports2.extensions, exports2.types);
    function charset(type) {
      if (!type || typeof type !== "string") {
        return false;
      }
      var match = EXTRACT_TYPE_REGEXP.exec(type);
      var mime = match && db[match[1].toLowerCase()];
      if (mime && mime.charset) {
        return mime.charset;
      }
      if (match && TEXT_TYPE_REGEXP.test(match[1])) {
        return "UTF-8";
      }
      return false;
    }
    function contentType(str) {
      if (!str || typeof str !== "string") {
        return false;
      }
      var mime = str.indexOf("/") === -1 ? exports2.lookup(str) : str;
      if (!mime) {
        return false;
      }
      if (mime.indexOf("charset") === -1) {
        var charset2 = exports2.charset(mime);
        if (charset2) mime += "; charset=" + charset2.toLowerCase();
      }
      return mime;
    }
    function extension(type) {
      if (!type || typeof type !== "string") {
        return false;
      }
      var match = EXTRACT_TYPE_REGEXP.exec(type);
      var exts = match && exports2.extensions[match[1].toLowerCase()];
      if (!exts || !exts.length) {
        return false;
      }
      return exts[0];
    }
    function lookup(path10) {
      if (!path10 || typeof path10 !== "string") {
        return false;
      }
      var extension2 = extname("x." + path10).toLowerCase().substr(1);
      if (!extension2) {
        return false;
      }
      return exports2.types[extension2] || false;
    }
    function populateMaps(extensions3, types) {
      var preference = ["nginx", "apache", void 0, "iana"];
      Object.keys(db).forEach(function forEachMimeType(type) {
        var mime = db[type];
        var exts = mime.extensions;
        if (!exts || !exts.length) {
          return;
        }
        extensions3[type] = exts;
        for (var i = 0; i < exts.length; i++) {
          var extension2 = exts[i];
          if (types[extension2]) {
            var from = preference.indexOf(db[types[extension2]].source);
            var to = preference.indexOf(mime.source);
            if (types[extension2] !== "application/octet-stream" && (from > to || from === to && types[extension2].substr(0, 12) === "application/")) {
              continue;
            }
          }
          types[extension2] = type;
        }
      });
    }
  }
});

// node_modules/bytes/index.js
var require_bytes = __commonJS({
  "node_modules/bytes/index.js"(exports2, module2) {
    "use strict";
    module2.exports = bytes;
    module2.exports.format = format;
    module2.exports.parse = parse;
    var formatThousandsRegExp = /\B(?=(\d{3})+(?!\d))/g;
    var formatDecimalsRegExp = /(?:\.0*|(\.[^0]+)0+)$/;
    var map = {
      b: 1,
      kb: 1 << 10,
      mb: 1 << 20,
      gb: 1 << 30,
      tb: (1 << 30) * 1024
    };
    var parseRegExp = /^((-|\+)?(\d+(?:\.\d+)?)) *(kb|mb|gb|tb)$/i;
    function bytes(value, options) {
      if (typeof value === "string") {
        return parse(value);
      }
      if (typeof value === "number") {
        return format(value, options);
      }
      return null;
    }
    function format(value, options) {
      if (!Number.isFinite(value)) {
        return null;
      }
      var mag = Math.abs(value);
      var thousandsSeparator = options && options.thousandsSeparator || "";
      var unitSeparator = options && options.unitSeparator || "";
      var decimalPlaces = options && options.decimalPlaces !== void 0 ? options.decimalPlaces : 2;
      var fixedDecimals = Boolean(options && options.fixedDecimals);
      var unit = options && options.unit || "";
      if (!unit || !map[unit.toLowerCase()]) {
        if (mag >= map.tb) {
          unit = "TB";
        } else if (mag >= map.gb) {
          unit = "GB";
        } else if (mag >= map.mb) {
          unit = "MB";
        } else if (mag >= map.kb) {
          unit = "KB";
        } else {
          unit = "B";
        }
      }
      var val = value / map[unit.toLowerCase()];
      var str = val.toFixed(decimalPlaces);
      if (!fixedDecimals) {
        str = str.replace(formatDecimalsRegExp, "$1");
      }
      if (thousandsSeparator) {
        str = str.replace(formatThousandsRegExp, thousandsSeparator);
      }
      return str + unitSeparator + unit;
    }
    function parse(val) {
      if (typeof val === "number" && !isNaN(val)) {
        return val;
      }
      if (typeof val !== "string") {
        return null;
      }
      var results = parseRegExp.exec(val);
      var floatValue;
      var unit = "b";
      if (!results) {
        floatValue = parseInt(val, 10);
        unit = "b";
      } else {
        floatValue = parseFloat(results[1]);
        unit = results[4].toLowerCase();
      }
      return Math.floor(map[unit] * floatValue);
    }
  }
});

// node_modules/content-disposition/index.js
var require_content_disposition = __commonJS({
  "node_modules/content-disposition/index.js"(exports2, module2) {
    "use strict";
    module2.exports = contentDisposition;
    module2.exports.parse = parse;
    var basename = require("path").basename;
    var ENCODE_URL_ATTR_CHAR_REGEXP = /[\x00-\x20"'()*,/:;<=>?@[\\\]{}\x7f]/g;
    var HEX_ESCAPE_REGEXP = /%[0-9A-Fa-f]{2}/;
    var HEX_ESCAPE_REPLACE_REGEXP = /%([0-9A-Fa-f]{2})/g;
    var NON_LATIN1_REGEXP = /[^\x20-\x7e\xa0-\xff]/g;
    var QESC_REGEXP = /\\([\u0000-\u007f])/g;
    var QUOTE_REGEXP = /([\\"])/g;
    var PARAM_REGEXP = /;[\x09\x20]*([!#$%&'*+.0-9A-Z^_`a-z|~-]+)[\x09\x20]*=[\x09\x20]*("(?:[\x20!\x23-\x5b\x5d-\x7e\x80-\xff]|\\[\x20-\x7e])*"|[!#$%&'*+.0-9A-Z^_`a-z|~-]+)[\x09\x20]*/g;
    var TEXT_REGEXP = /^[\x20-\x7e\x80-\xff]+$/;
    var TOKEN_REGEXP = /^[!#$%&'*+.0-9A-Z^_`a-z|~-]+$/;
    var EXT_VALUE_REGEXP = /^([A-Za-z0-9!#$%&+\-^_`{}~]+)'(?:[A-Za-z]{2,3}(?:-[A-Za-z]{3}){0,3}|[A-Za-z]{4,8}|)'((?:%[0-9A-Fa-f]{2}|[A-Za-z0-9!#$&+.^_`|~-])+)$/;
    var DISPOSITION_TYPE_REGEXP = /^([!#$%&'*+.0-9A-Z^_`a-z|~-]+)[\x09\x20]*(?:$|;)/;
    function contentDisposition(filename, options) {
      var opts = options || {};
      var type = opts.type || "attachment";
      var params = createparams(filename, opts.fallback);
      return format(new ContentDisposition(type, params));
    }
    function createparams(filename, fallback) {
      if (filename === void 0) {
        return;
      }
      var params = {};
      if (typeof filename !== "string") {
        throw new TypeError("filename must be a string");
      }
      if (fallback === void 0) {
        fallback = true;
      }
      if (typeof fallback !== "string" && typeof fallback !== "boolean") {
        throw new TypeError("fallback must be a string or boolean");
      }
      if (typeof fallback === "string" && NON_LATIN1_REGEXP.test(fallback)) {
        throw new TypeError("fallback must be ISO-8859-1 string");
      }
      var name = basename(filename);
      var isQuotedString = TEXT_REGEXP.test(name);
      var fallbackName = typeof fallback !== "string" ? fallback && getlatin1(name) : basename(fallback);
      var hasFallback = typeof fallbackName === "string" && fallbackName !== name;
      if (hasFallback || !isQuotedString || HEX_ESCAPE_REGEXP.test(name)) {
        params["filename*"] = name;
      }
      if (isQuotedString || hasFallback) {
        params.filename = hasFallback ? fallbackName : name;
      }
      return params;
    }
    function format(obj2) {
      var parameters = obj2.parameters;
      var type = obj2.type;
      if (!type || typeof type !== "string" || !TOKEN_REGEXP.test(type)) {
        throw new TypeError("invalid type");
      }
      var string = String(type).toLowerCase();
      if (parameters && typeof parameters === "object") {
        var param;
        var params = Object.keys(parameters).sort();
        for (var i = 0; i < params.length; i++) {
          param = params[i];
          var val = param.substr(-1) === "*" ? ustring(parameters[param]) : qstring(parameters[param]);
          string += "; " + param + "=" + val;
        }
      }
      return string;
    }
    function decodefield(str) {
      var match = EXT_VALUE_REGEXP.exec(str);
      if (!match) {
        throw new TypeError("invalid extended field value");
      }
      var charset = match[1].toLowerCase();
      var encoded = match[2];
      var value;
      var binary = encoded.replace(HEX_ESCAPE_REPLACE_REGEXP, pdecode);
      switch (charset) {
        case "iso-8859-1":
          value = getlatin1(binary);
          break;
        case "utf-8":
          value = new Buffer(binary, "binary").toString("utf8");
          break;
        default:
          throw new TypeError("unsupported charset in extended field");
      }
      return value;
    }
    function getlatin1(val) {
      return String(val).replace(NON_LATIN1_REGEXP, "?");
    }
    function parse(string) {
      if (!string || typeof string !== "string") {
        throw new TypeError("argument string is required");
      }
      var match = DISPOSITION_TYPE_REGEXP.exec(string);
      if (!match) {
        throw new TypeError("invalid type format");
      }
      var index = match[0].length;
      var type = match[1].toLowerCase();
      var key;
      var names = [];
      var params = {};
      var value;
      index = PARAM_REGEXP.lastIndex = match[0].substr(-1) === ";" ? index - 1 : index;
      while (match = PARAM_REGEXP.exec(string)) {
        if (match.index !== index) {
          throw new TypeError("invalid parameter format");
        }
        index += match[0].length;
        key = match[1].toLowerCase();
        value = match[2];
        if (names.indexOf(key) !== -1) {
          throw new TypeError("invalid duplicate parameter");
        }
        names.push(key);
        if (key.indexOf("*") + 1 === key.length) {
          key = key.slice(0, -1);
          value = decodefield(value);
          params[key] = value;
          continue;
        }
        if (typeof params[key] === "string") {
          continue;
        }
        if (value[0] === '"') {
          value = value.substr(1, value.length - 2).replace(QESC_REGEXP, "$1");
        }
        params[key] = value;
      }
      if (index !== -1 && index !== string.length) {
        throw new TypeError("invalid parameter format");
      }
      return new ContentDisposition(type, params);
    }
    function pdecode(str, hex) {
      return String.fromCharCode(parseInt(hex, 16));
    }
    function pencode(char) {
      var hex = String(char).charCodeAt(0).toString(16).toUpperCase();
      return hex.length === 1 ? "%0" + hex : "%" + hex;
    }
    function qstring(val) {
      var str = String(val);
      return '"' + str.replace(QUOTE_REGEXP, "\\$1") + '"';
    }
    function ustring(val) {
      var str = String(val);
      var encoded = encodeURIComponent(str).replace(ENCODE_URL_ATTR_CHAR_REGEXP, pencode);
      return "UTF-8''" + encoded;
    }
    function ContentDisposition(type, parameters) {
      this.type = type;
      this.parameters = parameters;
    }
  }
});

// node_modules/path-is-inside/lib/path-is-inside.js
var require_path_is_inside = __commonJS({
  "node_modules/path-is-inside/lib/path-is-inside.js"(exports2, module2) {
    "use strict";
    var path10 = require("path");
    module2.exports = function(thePath, potentialParent) {
      thePath = stripTrailingSep(thePath);
      potentialParent = stripTrailingSep(potentialParent);
      if (process.platform === "win32") {
        thePath = thePath.toLowerCase();
        potentialParent = potentialParent.toLowerCase();
      }
      return thePath.lastIndexOf(potentialParent, 0) === 0 && (thePath[potentialParent.length] === path10.sep || thePath[potentialParent.length] === void 0);
    };
    function stripTrailingSep(thePath) {
      if (thePath[thePath.length - 1] === path10.sep) {
        return thePath.slice(0, -1);
      }
      return thePath;
    }
  }
});

// node_modules/range-parser/index.js
var require_range_parser = __commonJS({
  "node_modules/range-parser/index.js"(exports2, module2) {
    "use strict";
    module2.exports = rangeParser;
    function rangeParser(size, str, options) {
      var index = str.indexOf("=");
      if (index === -1) {
        return -2;
      }
      var arr = str.slice(index + 1).split(",");
      var ranges = [];
      ranges.type = str.slice(0, index);
      for (var i = 0; i < arr.length; i++) {
        var range = arr[i].split("-");
        var start = parseInt(range[0], 10);
        var end = parseInt(range[1], 10);
        if (isNaN(start)) {
          start = size - end;
          end = size - 1;
        } else if (isNaN(end)) {
          end = size - 1;
        }
        if (end > size - 1) {
          end = size - 1;
        }
        if (isNaN(start) || isNaN(end) || start > end || start < 0) {
          continue;
        }
        ranges.push({
          start,
          end
        });
      }
      if (ranges.length < 1) {
        return -1;
      }
      return options && options.combine ? combineRanges(ranges) : ranges;
    }
    function combineRanges(ranges) {
      var ordered = ranges.map(mapWithIndex).sort(sortByRangeStart);
      for (var j = 0, i = 1; i < ordered.length; i++) {
        var range = ordered[i];
        var current = ordered[j];
        if (range.start > current.end + 1) {
          ordered[++j] = range;
        } else if (range.end > current.end) {
          current.end = range.end;
          current.index = Math.min(current.index, range.index);
        }
      }
      ordered.length = j + 1;
      var combined = ordered.sort(sortByRangeIndex).map(mapWithoutIndex);
      combined.type = ranges.type;
      return combined;
    }
    function mapWithIndex(range, index) {
      return {
        start: range.start,
        end: range.end,
        index
      };
    }
    function mapWithoutIndex(range) {
      return {
        start: range.start,
        end: range.end
      };
    }
    function sortByRangeIndex(a, b) {
      return a.index - b.index;
    }
    function sortByRangeStart(a, b) {
      return a.start - b.start;
    }
  }
});

// node_modules/serve-handler/src/directory.js
var require_directory = __commonJS({
  "node_modules/serve-handler/src/directory.js"(exports2, module2) {
    (function() {
      function directory(it) {
        var encodeHTML = typeof _encodeHTML !== "undefined" ? _encodeHTML : /* @__PURE__ */ (function(doNotSkipEncoded) {
          var encodeHTMLRules = { "&": "&#38;", "<": "&#60;", ">": "&#62;", '"': "&#34;", "'": "&#39;", "/": "&#47;" }, matchHTML = doNotSkipEncoded ? /[&<>"'\/]/g : /&(?!#?\w+;)|<|>|"|'|\//g;
          return function(code) {
            return code ? code.toString().replace(matchHTML, function(m) {
              return encodeHTMLRules[m] || m;
            }) : "";
          };
        })();
        var out = '<!DOCTYPE html><html lang="en"> <head> <meta charset="utf-8"> <meta name="viewport" content="width=device-width, initial-scale=1"> <title>Files within ' + encodeHTML(it.directory) + `</title> <style>body { margin: 0; padding: 30px; background: #fff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; -webkit-font-smoothing: antialiased;}main { max-width: 920px;}header { display: flex; justify-content: space-between; flex-wrap: wrap;}h1 { font-size: 18px; font-weight: 500; margin-top: 0; color: #000;}header h1 a { font-size: 18px; font-weight: 500; margin-top: 0; color: #000;}h1 i { font-style: normal;}ul { margin: 0 0 0 -2px; padding: 20px 0 0 0;}ul li { list-style: none; font-size: 14px; display: flex; justify-content: space-between;}a { text-decoration: none;}ul a { color: #000; padding: 10px 5px; margin: 0 -5px; white-space: nowrap; overflow: hidden; display: block; width: 100%; text-overflow: ellipsis;}header a { color: #0076FF; font-size: 11px; font-weight: 400; display: inline-block; line-height: 20px;}svg { height: 13px; vertical-align: text-bottom;}ul a::before { display: inline-block; vertical-align: middle; margin-right: 10px; width: 24px; text-align: center; line-height: 12px;}ul a.file::before { content: url("data:image/svg+xml;utf8,<svg width='15' height='19' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10 8C8.34 8 7 6.66 7 5V1H3c-1.1 0-2 .9-2 2v13c0 1.1.9 2 2 2h9c1.1 0 2-.9 2-2V8h-4zM8 5c0 1.1.9 2 2 2h3.59L8 1.41V5zM3 0h5l7 7v9c0 1.66-1.34 3-3 3H3c-1.66 0-3-1.34-3-3V3c0-1.66 1.34-3 3-3z' fill='black'/></svg>");}ul a:hover { text-decoration: underline;}ul a.folder::before { content: url("data:image/svg+xml;utf8,<svg width='20' height='16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M18.784 3.87a1.565 1.565 0 0 0-.565-.356V2.426c0-.648-.523-1.171-1.15-1.171H8.996L7.908.25A.89.89 0 0 0 7.302 0H2.094C1.445 0 .944.523.944 1.171v2.3c-.21.085-.398.21-.565.356a1.348 1.348 0 0 0-.377 1.004l.398 9.83C.42 15.393 1.048 16 1.8 16h15.583c.753 0 1.36-.586 1.4-1.339l.398-9.83c.021-.313-.125-.69-.397-.962zM1.843 3.41V1.191c0-.146.104-.272.25-.272H7.26l1.234 1.088c.083.042.167.104.293.104h8.282c.125 0 .25.126.25.272V3.41H1.844zm15.54 11.712H1.78a.47.47 0 0 1-.481-.46l-.397-9.83c0-.147.041-.252.125-.356a.504.504 0 0 1 .377-.147H17.78c.125 0 .272.063.377.147.083.083.125.209.125.334l-.418 9.83c-.021.272-.23.482-.481.482z' fill='black'/></svg>");}ul a.lambda::before { content: url("data:image/svg+xml; utf8,<svg width='15' height='19' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M3.5 14.4354H5.31622L7.30541 9.81311H7.43514L8.65315 13.0797C9.05676 14.1643 9.55405 14.5 10.7 14.5C11.0171 14.5 11.291 14.4677 11.5 14.4032V13.1572C11.3847 13.1766 11.2622 13.2024 11.1541 13.2024C10.6351 13.2024 10.3829 13.0281 10.1595 12.4664L8.02613 7.07586C7.21171 5.01646 6.54865 4.5 5.11441 4.5C4.83333 4.5 4.62432 4.53228 4.37207 4.59038V5.83635C4.56667 5.81052 4.66036 5.79761 4.77568 5.79761C5.64775 5.79761 5.9 6.0042 6.4045 7.19852L6.64234 7.77954L3.5 14.4354Z' fill='black'/><rect x='0.5' y='0.5' width='14' height='18' rx='2.5' stroke='black'/></svg>");}ul a.file.gif::before,ul a.file.jpg::before,ul a.file.png::before,ul a.file.svg::before { content: url("data:image/svg+xml;utf8,<svg width='16' height='16' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg' fill='none' stroke='black' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'><rect x='6' y='6' width='68' height='68' rx='5' ry='5'/><circle cx='24' cy='24' r='8'/><path d='M73 49L59 34 37 52m16 20L27 42 7 58'/></svg>");}::selection { background-color: #79FFE1; color: #000;}::-moz-selection { background-color: #79FFE1; color: #000;}@media (min-width: 768px) { ul {display: flex;flex-wrap: wrap; } ul li {width: 230px;padding-right: 20px; }}@media (min-width: 992px) { body {padding: 45px; } h1, header h1 a {font-size: 15px; } ul li {font-size: 13px;box-sizing: border-box;justify-content: flex-start; }}</style> </head> <body> <main> <header> <h1> <i>Index of&nbsp;</i> `;
        var arr1 = it.paths;
        if (arr1) {
          var value, index = -1, l1 = arr1.length - 1;
          while (index < l1) {
            value = arr1[index += 1];
            out += ' <a href="/' + encodeHTML(value.url) + '">' + encodeHTML(value.name) + "</a> ";
          }
        }
        out += ' </h1> </header> <ul id="files"> ';
        var arr2 = it.files;
        if (arr2) {
          var value, index = -1, l2 = arr2.length - 1;
          while (index < l2) {
            value = arr2[index += 1];
            out += ' <li> <a href="' + encodeHTML(value.relative) + '" title="' + encodeHTML(value.title) + '" class="' + encodeHTML(value.type) + " " + encodeHTML(value.ext) + '">' + encodeHTML(value.base) + "</a> </li> ";
          }
        }
        out += " </ul></main> </body></html>";
        return out;
      }
      var itself = directory, _encodeHTML = /* @__PURE__ */ (function(doNotSkipEncoded) {
        var encodeHTMLRules = { "&": "&#38;", "<": "&#60;", ">": "&#62;", '"': "&#34;", "'": "&#39;", "/": "&#47;" }, matchHTML = doNotSkipEncoded ? /[&<>"'\/]/g : /&(?!#?\w+;)|<|>|"|'|\//g;
        return function(code) {
          return code ? code.toString().replace(matchHTML, function(m) {
            return encodeHTMLRules[m] || m;
          }) : "";
        };
      })();
      if (typeof module2 !== "undefined" && module2.exports) module2.exports = itself;
      else if (typeof define === "function") define(function() {
        return itself;
      });
      else {
        window.render = window.render || {};
        window.render["directory"] = itself;
      }
    })();
  }
});

// node_modules/serve-handler/src/error.js
var require_error = __commonJS({
  "node_modules/serve-handler/src/error.js"(exports2, module2) {
    (function() {
      function error(it) {
        var out = '<!DOCTYPE html><head> <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"/> <style> body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; cursor: default; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; position: absolute; top: 0; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; } main, aside, section { display: flex; justify-content: center; align-items: center; flex-direction: column; } main { height: 100%; } aside { background: #000; flex-shrink: 1; padding: 30px 20px; } aside p { margin: 0; color: #999999; font-size: 14px; line-height: 24px; } aside a { color: #fff; text-decoration: none; } section span { font-size: 24px; font-weight: 500; display: block; border-bottom: 1px solid #EAEAEA; text-align: center; padding-bottom: 20px; width: 100px; } section p { font-size: 14px; font-weight: 400; } section span + p { margin: 20px 0 0 0; } @media (min-width: 768px) { section { height: 40px; flex-direction: row; } section span, section p { height: 100%; line-height: 40px; } section span { border-bottom: 0; border-right: 1px solid #EAEAEA; padding: 0 20px 0 0; width: auto; } section span + p { margin: 0; padding-left: 20px; } aside { padding: 50px 0; } aside p { max-width: 520px; text-align: center; } } </style></head><body> <main> <section> <span>' + it.statusCode + "</span> <p>" + it.message + "</p> </section> </main></body>";
        return out;
      }
      var itself = error, _encodeHTML = /* @__PURE__ */ (function(doNotSkipEncoded) {
        var encodeHTMLRules = { "&": "&#38;", "<": "&#60;", ">": "&#62;", '"': "&#34;", "'": "&#39;", "/": "&#47;" }, matchHTML = doNotSkipEncoded ? /[&<>"'\/]/g : /&(?!#?\w+;)|<|>|"|'|\//g;
        return function(code) {
          return code ? code.toString().replace(matchHTML, function(m) {
            return encodeHTMLRules[m] || m;
          }) : "";
        };
      })();
      if (typeof module2 !== "undefined" && module2.exports) module2.exports = itself;
      else if (typeof define === "function") define(function() {
        return itself;
      });
      else {
        window.render = window.render || {};
        window.render["error"] = itself;
      }
    })();
  }
});

// node_modules/serve-handler/src/index.js
var require_src = __commonJS({
  "node_modules/serve-handler/src/index.js"(exports2, module2) {
    var { promisify: promisify2 } = require("util");
    var path10 = require("path");
    var { createHash } = require("crypto");
    var { realpath, lstat, createReadStream: createReadStream2, readdir } = require("fs");
    var url2 = require("url");
    var slasher = require_glob_slash();
    var minimatch = require_minimatch();
    var pathToRegExp = require_path_to_regexp();
    var mime = require_mime_types();
    var bytes = require_bytes();
    var contentDisposition = require_content_disposition();
    var isPathInside = require_path_is_inside();
    var parseRange = require_range_parser();
    var directoryTemplate = require_directory();
    var errorTemplate = require_error();
    var etags = /* @__PURE__ */ new Map();
    var calculateSha = (handlers, absolutePath) => new Promise((resolve2, reject2) => {
      const hash = createHash("sha1");
      hash.update(path10.extname(absolutePath));
      hash.update("-");
      const rs = handlers.createReadStream(absolutePath);
      rs.on("error", reject2);
      rs.on("data", (buf) => hash.update(buf));
      rs.on("end", () => {
        const sha = hash.digest("hex");
        resolve2(sha);
      });
    });
    var sourceMatches = (source2, requestPath, allowSegments) => {
      const keys = [];
      const slashed = slasher(source2);
      const resolvedPath = path10.posix.resolve(requestPath);
      let results = null;
      if (allowSegments) {
        const normalized = slashed.replace("*", "(.*)");
        const expression = pathToRegExp(normalized, keys);
        results = expression.exec(resolvedPath);
        if (!results) {
          keys.length = 0;
        }
      }
      if (results || minimatch(resolvedPath, slashed)) {
        return {
          keys,
          results
        };
      }
      return null;
    };
    var toTarget = (source2, destination, previousPath) => {
      const matches = sourceMatches(source2, previousPath, true);
      if (!matches) {
        return null;
      }
      const { keys, results } = matches;
      const props = {};
      const { protocol } = url2.parse(destination);
      const normalizedDest = protocol ? destination : slasher(destination);
      const toPath = pathToRegExp.compile(normalizedDest);
      for (let index = 0; index < keys.length; index++) {
        const { name } = keys[index];
        props[name] = results[index + 1];
      }
      return toPath(props);
    };
    var applyRewrites = (requestPath, rewrites = [], repetitive) => {
      const rewritesCopy = rewrites.slice();
      const fallback = repetitive ? requestPath : null;
      if (rewritesCopy.length === 0) {
        return fallback;
      }
      for (let index = 0; index < rewritesCopy.length; index++) {
        const { source: source2, destination } = rewrites[index];
        const target = toTarget(source2, destination, requestPath);
        if (target) {
          rewritesCopy.splice(index, 1);
          return applyRewrites(slasher(target), rewritesCopy, true);
        }
      }
      return fallback;
    };
    var ensureSlashStart = (target) => target.startsWith("/") ? target : `/${target}`;
    var shouldRedirect = (decodedPath, { redirects = [], trailingSlash }, cleanUrl) => {
      const slashing = typeof trailingSlash === "boolean";
      const defaultType = 301;
      const matchHTML = /(\.html|\/index)$/g;
      if (redirects.length === 0 && !slashing && !cleanUrl) {
        return null;
      }
      if (cleanUrl && matchHTML.test(decodedPath)) {
        decodedPath = decodedPath.replace(matchHTML, "");
        if (decodedPath.indexOf("//") > -1) {
          decodedPath = decodedPath.replace(/\/+/g, "/");
        }
        return {
          target: ensureSlashStart(decodedPath),
          statusCode: defaultType
        };
      }
      if (slashing) {
        const { ext, name } = path10.parse(decodedPath);
        const isTrailed = decodedPath.endsWith("/");
        const isDotfile = name.startsWith(".");
        let target = null;
        if (!trailingSlash && isTrailed) {
          target = decodedPath.slice(0, -1);
        } else if (trailingSlash && !isTrailed && !ext && !isDotfile) {
          target = `${decodedPath}/`;
        }
        if (decodedPath.indexOf("//") > -1) {
          target = decodedPath.replace(/\/+/g, "/");
        }
        if (target) {
          return {
            target: ensureSlashStart(target),
            statusCode: defaultType
          };
        }
      }
      for (let index = 0; index < redirects.length; index++) {
        const { source: source2, destination, type } = redirects[index];
        const target = toTarget(source2, destination, decodedPath);
        if (target) {
          return {
            target,
            statusCode: type || defaultType
          };
        }
      }
      return null;
    };
    var appendHeaders = (target, source2) => {
      for (let index = 0; index < source2.length; index++) {
        const { key, value } = source2[index];
        target[key] = value;
      }
    };
    var getHeaders = async (handlers, config, current, absolutePath, stats) => {
      const { headers: customHeaders = [], etag = false } = config;
      const related = {};
      const { base: base2 } = path10.parse(absolutePath);
      const relativePath = path10.relative(current, absolutePath);
      if (customHeaders.length > 0) {
        for (let index = 0; index < customHeaders.length; index++) {
          const { source: source2, headers: headers2 } = customHeaders[index];
          if (sourceMatches(source2, slasher(relativePath))) {
            appendHeaders(related, headers2);
          }
        }
      }
      let defaultHeaders = {};
      if (stats) {
        defaultHeaders = {
          "Content-Length": stats.size,
          // Default to "inline", which always tries to render in the browser,
          // if that's not working, it will save the file. But to be clear: This
          // only happens if it cannot find a appropiate value.
          "Content-Disposition": contentDisposition(base2, {
            type: "inline"
          }),
          "Accept-Ranges": "bytes"
        };
        if (etag) {
          let [mtime, sha] = etags.get(absolutePath) || [];
          if (Number(mtime) !== Number(stats.mtime)) {
            sha = await calculateSha(handlers, absolutePath);
            etags.set(absolutePath, [stats.mtime, sha]);
          }
          defaultHeaders["ETag"] = `"${sha}"`;
        } else {
          defaultHeaders["Last-Modified"] = stats.mtime.toUTCString();
        }
        const contentType = mime.contentType(base2);
        if (contentType) {
          defaultHeaders["Content-Type"] = contentType;
        }
      }
      const headers = Object.assign(defaultHeaders, related);
      for (const key in headers) {
        if (headers.hasOwnProperty(key) && headers[key] === null) {
          delete headers[key];
        }
      }
      return headers;
    };
    var applicable = (decodedPath, configEntry) => {
      if (typeof configEntry === "boolean") {
        return configEntry;
      }
      if (Array.isArray(configEntry)) {
        for (let index = 0; index < configEntry.length; index++) {
          const source2 = configEntry[index];
          if (sourceMatches(source2, decodedPath)) {
            return true;
          }
        }
        return false;
      }
      return true;
    };
    var getPossiblePaths = (relativePath, extension) => [
      path10.join(relativePath, `index${extension}`),
      relativePath.endsWith("/") ? relativePath.replace(/\/$/g, extension) : relativePath + extension
    ].filter((item) => path10.basename(item) !== extension);
    var findRelated = async (current, relativePath, rewrittenPath, originalStat) => {
      const possible = rewrittenPath ? [rewrittenPath] : getPossiblePaths(relativePath, ".html");
      let stats = null;
      for (let index = 0; index < possible.length; index++) {
        const related = possible[index];
        const absolutePath = path10.join(current, related);
        try {
          stats = await originalStat(absolutePath);
        } catch (err) {
          if (err.code !== "ENOENT" && err.code !== "ENOTDIR") {
            throw err;
          }
        }
        if (stats) {
          return {
            stats,
            absolutePath
          };
        }
      }
      return null;
    };
    var canBeListed = (excluded, file) => {
      const slashed = slasher(file);
      let whether = true;
      for (let mark = 0; mark < excluded.length; mark++) {
        const source2 = excluded[mark];
        if (sourceMatches(source2, slashed)) {
          whether = false;
          break;
        }
      }
      return whether;
    };
    var renderDirectory = async (current, acceptsJSON, handlers, methods, config, paths) => {
      const { directoryListing, trailingSlash, unlisted = [], renderSingle } = config;
      const slashSuffix = typeof trailingSlash === "boolean" ? trailingSlash ? "/" : "" : "/";
      const { relativePath, absolutePath } = paths;
      const excluded = [
        ".DS_Store",
        ".git",
        ...unlisted
      ];
      if (!applicable(relativePath, directoryListing) && !renderSingle) {
        return {};
      }
      let files = await handlers.readdir(absolutePath);
      const canRenderSingle = renderSingle && files.length === 1;
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        const filePath = path10.resolve(absolutePath, file);
        const details = path10.parse(filePath);
        let stats = null;
        if (methods.lstat) {
          stats = await handlers.lstat(filePath, true);
        } else {
          stats = await handlers.lstat(filePath);
        }
        details.relative = path10.join(relativePath, details.base);
        if (stats.isDirectory()) {
          details.base += slashSuffix;
          details.relative += slashSuffix;
          details.type = "folder";
        } else {
          if (canRenderSingle) {
            return {
              singleFile: true,
              absolutePath: filePath,
              stats
            };
          }
          details.ext = details.ext.split(".")[1] || "txt";
          details.type = "file";
          details.size = bytes(stats.size, {
            unitSeparator: " ",
            decimalPlaces: 0
          });
        }
        details.title = details.base;
        if (canBeListed(excluded, file)) {
          files[index] = details;
        } else {
          delete files[index];
        }
      }
      const toRoot = path10.relative(current, absolutePath);
      const directory = path10.join(path10.basename(current), toRoot, slashSuffix);
      const pathParts = directory.split(path10.sep).filter(Boolean);
      files = files.sort((a, b) => {
        const aIsDir = a.type === "directory";
        const bIsDir = b.type === "directory";
        if (aIsDir && !bIsDir) {
          return -1;
        }
        if (bIsDir && !aIsDir || a.base > b.base) {
          return 1;
        }
        if (a.base < b.base) {
          return -1;
        }
        return 0;
      }).filter(Boolean);
      if (toRoot.length > 0) {
        const directoryPath = [...pathParts].slice(1);
        const relative = path10.join("/", ...directoryPath, "..", slashSuffix);
        files.unshift({
          type: "directory",
          base: "..",
          relative,
          title: relative,
          ext: ""
        });
      }
      const subPaths = [];
      for (let index = 0; index < pathParts.length; index++) {
        const parents = [];
        const isLast = index === pathParts.length - 1;
        let before = 0;
        while (before <= index) {
          parents.push(pathParts[before]);
          before++;
        }
        parents.shift();
        subPaths.push({
          name: pathParts[index] + (isLast ? slashSuffix : "/"),
          url: index === 0 ? "" : parents.join("/") + slashSuffix
        });
      }
      const spec = {
        files,
        directory,
        paths: subPaths
      };
      const output = acceptsJSON ? JSON.stringify(spec) : directoryTemplate(spec);
      return { directory: output };
    };
    var sendError = async (absolutePath, response, acceptsJSON, current, handlers, config, spec) => {
      const { err: original, message, code, statusCode } = spec;
      if (original && process.env.NODE_ENV !== "test") {
        console.error(original);
      }
      response.statusCode = statusCode;
      if (acceptsJSON) {
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.end(JSON.stringify({
          error: {
            code,
            message
          }
        }));
        return;
      }
      let stats = null;
      const errorPage = path10.join(current, `${statusCode}.html`);
      try {
        stats = await handlers.lstat(errorPage);
      } catch (err) {
        if (err.code !== "ENOENT") {
          console.error(err);
        }
      }
      if (stats) {
        let stream2 = null;
        try {
          stream2 = await handlers.createReadStream(errorPage);
          const headers2 = await getHeaders(handlers, config, current, errorPage, stats);
          response.writeHead(statusCode, headers2);
          stream2.pipe(response);
          return;
        } catch (err) {
          console.error(err);
        }
      }
      const headers = await getHeaders(handlers, config, current, absolutePath, null);
      headers["Content-Type"] = "text/html; charset=utf-8";
      response.writeHead(statusCode, headers);
      response.end(errorTemplate({ statusCode, message }));
    };
    var internalError = async (...args) => {
      const lastIndex = args.length - 1;
      const err = args[lastIndex];
      args[lastIndex] = {
        statusCode: 500,
        code: "internal_server_error",
        message: "A server error has occurred",
        err
      };
      return sendError(...args);
    };
    var getHandlers = (methods) => Object.assign({
      lstat: promisify2(lstat),
      realpath: promisify2(realpath),
      createReadStream: createReadStream2,
      readdir: promisify2(readdir),
      sendError
    }, methods);
    module2.exports = async (request, response, config = {}, methods = {}) => {
      const cwd = process.cwd();
      const current = config.public ? path10.resolve(cwd, config.public) : cwd;
      const handlers = getHandlers(methods);
      let relativePath = null;
      let acceptsJSON = null;
      if (request.headers.accept) {
        acceptsJSON = request.headers.accept.includes("application/json");
      }
      try {
        relativePath = decodeURIComponent(url2.parse(request.url).pathname);
      } catch (err) {
        return sendError("/", response, acceptsJSON, current, handlers, config, {
          statusCode: 400,
          code: "bad_request",
          message: "Bad Request"
        });
      }
      let absolutePath = path10.join(current, relativePath);
      if (!isPathInside(absolutePath, current)) {
        return sendError(absolutePath, response, acceptsJSON, current, handlers, config, {
          statusCode: 400,
          code: "bad_request",
          message: "Bad Request"
        });
      }
      const cleanUrl = applicable(relativePath, config.cleanUrls);
      const redirect = shouldRedirect(relativePath, config, cleanUrl);
      if (redirect) {
        response.writeHead(redirect.statusCode, {
          Location: encodeURI(redirect.target)
        });
        response.end();
        return;
      }
      let stats = null;
      if (path10.extname(relativePath) !== "") {
        try {
          stats = await handlers.lstat(absolutePath);
        } catch (err) {
          if (err.code !== "ENOENT" && err.code !== "ENOTDIR") {
            return internalError(absolutePath, response, acceptsJSON, current, handlers, config, err);
          }
        }
      }
      const rewrittenPath = applyRewrites(relativePath, config.rewrites);
      if (!stats && (cleanUrl || rewrittenPath)) {
        try {
          const related = await findRelated(current, relativePath, rewrittenPath, handlers.lstat);
          if (related) {
            ({ stats, absolutePath } = related);
          }
        } catch (err) {
          if (err.code !== "ENOENT" && err.code !== "ENOTDIR") {
            return internalError(absolutePath, response, acceptsJSON, current, handlers, config, err);
          }
        }
      }
      if (!stats) {
        try {
          stats = await handlers.lstat(absolutePath);
        } catch (err) {
          if (err.code !== "ENOENT" && err.code !== "ENOTDIR") {
            return internalError(absolutePath, response, acceptsJSON, current, handlers, config, err);
          }
        }
      }
      if (stats && stats.isDirectory()) {
        let directory = null;
        let singleFile = null;
        try {
          const related = await renderDirectory(current, acceptsJSON, handlers, methods, config, {
            relativePath,
            absolutePath
          });
          if (related.singleFile) {
            ({ stats, absolutePath, singleFile } = related);
          } else {
            ({ directory } = related);
          }
        } catch (err) {
          if (err.code !== "ENOENT") {
            return internalError(absolutePath, response, acceptsJSON, current, handlers, config, err);
          }
        }
        if (directory) {
          const contentType = acceptsJSON ? "application/json; charset=utf-8" : "text/html; charset=utf-8";
          response.statusCode = 200;
          response.setHeader("Content-Type", contentType);
          response.end(directory);
          return;
        }
        if (!singleFile) {
          stats = null;
        }
      }
      const isSymLink = stats && stats.isSymbolicLink();
      if (!stats || !config.symlinks && isSymLink) {
        return handlers.sendError(absolutePath, response, acceptsJSON, current, handlers, config, {
          statusCode: 404,
          code: "not_found",
          message: "The requested path could not be found"
        });
      }
      if (isSymLink) {
        try {
          absolutePath = await handlers.realpath(absolutePath);
        } catch (err) {
          if (err.code !== "ENOENT") {
            throw err;
          }
          return handlers.sendError(absolutePath, response, acceptsJSON, current, handlers, config, {
            statusCode: 404,
            code: "not_found",
            message: "The requested path could not be found"
          });
        }
        stats = await handlers.lstat(absolutePath);
      }
      const streamOpts = {};
      if (request.headers.range && stats.size) {
        const range = parseRange(stats.size, request.headers.range);
        if (typeof range === "object" && range.type === "bytes") {
          const { start, end } = range[0];
          streamOpts.start = start;
          streamOpts.end = end;
          response.statusCode = 206;
        } else {
          response.statusCode = 416;
          response.setHeader("Content-Range", `bytes */${stats.size}`);
        }
      }
      let stream2 = null;
      try {
        stream2 = await handlers.createReadStream(absolutePath, streamOpts);
      } catch (err) {
        return internalError(absolutePath, response, acceptsJSON, current, handlers, config, err);
      }
      const headers = await getHeaders(handlers, config, current, absolutePath, stats);
      if (streamOpts.start !== void 0 && streamOpts.end !== void 0) {
        headers["Content-Range"] = `bytes ${streamOpts.start}-${streamOpts.end}/${stats.size}`;
        headers["Content-Length"] = streamOpts.end - streamOpts.start + 1;
      }
      if (request.headers.range == null && headers.ETag && headers.ETag === request.headers["if-none-match"]) {
        response.statusCode = 304;
        response.end();
        return;
      }
      response.writeHead(response.statusCode || 200, headers);
      stream2.pipe(response);
    };
  }
});

// env.json
var require_env = __commonJS({
  "env.json"(exports2, module2) {
    module2.exports = {
      NODE_ENV: "production",
      NODE_TLS_REJECT_UNAUTHORIZED: 0
    };
  }
});

// config.json
var require_config = __commonJS({
  "config.json"(exports2, module2) {
    module2.exports = {
      XML_HEADER: '<?xml version="1.0" encoding="utf-8"?>',
      API_SERVER_HOST: "http://127.0.0.1",
      API_SERVER_PORT: 4343,
      STATIC_SERVER_HOST: "http://127.0.0.1",
      STATIC_SERVER_PORT: 4664,
      SWF_URL: "/animation/414827163ad4eb60",
      STORE_URL: "/store/3a981f5cb2739137",
      CLIENT_URL: "/static/ad44370a650793d9",
      CHAR_BASE_URL: "/characters",
      THUMB_BASE_URL: "/thumbnails",
      USERDATA_DIR: "./_USERDATA",
      ASSET_FOLDER: "./_ASSETS",
      CACHE_FOLDER: "./_CACH\xC9",
      EXPORT_FOLDER: "./_EXPORTS",
      LOG_FOLDER: "./_LOGS",
      SAVED_FOLDER: "./_SAVED",
      WRAPPER_VER: "2.1.0"
    };
  }
});

// src/main/index.ts
var import_electron2 = require("electron");
var import_fs19 = require("fs");

// src/main/storage/directories.ts
var import_fs = require("fs");
var import_path = require("path");
var DirUtil = class _DirUtil {
  constructor() {
    const requiredPaths = [
      this.userData,
      this.asset,
      this.cache,
      this.export,
      this.log,
      this.saved
    ];
    for (const p of requiredPaths) {
      if (!(0, import_fs.existsSync)(p)) {
        (0, import_fs.mkdirSync)(p);
      }
    }
  }
  static get instance() {
    if (!_DirUtil._instance) {
      _DirUtil._instance = new _DirUtil();
    }
    return _DirUtil._instance;
  }
  get userData() {
    if (process.versions.hasOwnProperty("electron")) {
      const { app: app3 } = require("electron");
      return app3.getPath("userData");
    }
    return (0, import_path.join)(__dirname, "../../", "./_USERDATA");
  }
  get static() {
    return (0, import_path.join)(__dirname, "../resources/static");
  }
  get asset() {
    return (0, import_path.join)(this.userData, "./_ASSETS");
  }
  get cache() {
    return (0, import_path.join)(this.userData, "./_CACH\xC9");
  }
  get export() {
    return (0, import_path.join)(this.userData, "./_EXPORTS");
  }
  get log() {
    return (0, import_path.join)(this.userData, "./_LOGS");
  }
  get saved() {
    return (0, import_path.join)(this.userData, "./_SAVED");
  }
  get store() {
    return (0, import_path.join)(this.static, "/store/3a981f5cb2739137");
  }
};
var directories_default = DirUtil.instance;

// src/main/index.ts
var import_path16 = require("path");

// src/main/storage/settings.ts
var import_fs2 = __toESM(require("fs"));
var import_path2 = require("path");
var Settings = class _Settings {
  constructor() {
    this.path = (0, import_path2.join)(directories_default.saved, "settings.json");
    this.json = {
      TRUNCATED_THEMELIST: false,
      SHOW_WAVEFORMS: true,
      IS_WIDE: "1",
      SAVE_LOG_FILES: false,
      HIDE_NAVBAR: true,
      DEFAULT_WATERMARK: "none"
    };
    const defaultVals = this.json;
    if (!import_fs2.default.existsSync(this.path)) {
      console.error("Settings doesn't exist! Creating...");
      this.save(defaultVals);
      try {
        this.refresh();
      } catch (e) {
        throw new Error("Something is extremely awfully horribly terribly preposterously crazily insanely madly wrong. You may be in a read-only system/admin folder.");
      }
    }
    this.refresh();
    if (Object.keys(this.json).length !== Object.keys(defaultVals).length) {
      for (let key in this.json) {
        if (defaultVals[key] != null) {
          defaultVals[key] = this.json[key];
        }
      }
      this.save(defaultVals);
    }
  }
  static get instance() {
    if (!_Settings._instance) {
      _Settings._instance = new _Settings();
    }
    return _Settings._instance;
  }
  /**
   * refreshes this.json using the this.json in its current state
   */
  refresh() {
    const data = import_fs2.default.readFileSync(this.path);
    this.json = JSON.parse(data.toString());
  }
  /**
   * saves this.json into the settings.json file
   */
  save(newData) {
    try {
      import_fs2.default.writeFileSync(this.path, JSON.stringify(newData, null, "	"));
    } catch (err) {
      console.error("Error saving DB:", err);
    }
  }
  /**
   * returns all the stored settings in an object
   */
  getAllSettings() {
    return {
      truncatedThemeList: this.truncatedThemeList,
      showWaveforms: this.showWaveforms,
      isWide: this.isWide,
      saveLogFiles: this.saveLogFiles,
      hideNavbar: this.hideNavbar,
      defaultWatermark: this.defaultWatermark
    };
  }
  /**
   * Cuts down the amount of themes that clog up the themelist in the videomaker.
   */
  get truncatedThemeList() {
    return this.json["TRUNCATED_THEMELIST"];
  }
  set truncatedThemeList(newValue) {
    this.json["TRUNCATED_THEMELIST"] = newValue;
    this.save(this.json);
  }
  /**
   * Forces waveforms to be off in the videomaker.
   */
  get showWaveforms() {
    return this.json["SHOW_WAVEFORMS"];
  }
  set showWaveforms(newValue) {
    this.json["SHOW_WAVEFORMS"] = newValue;
    this.save(this.json);
  }
  /**
   * Sets the video player to 16:9 if true or 14:9 if false.
   */
  get isWide() {
    return this.json["IS_WIDE"] == "1";
  }
  set isWide(newValue) {
    const whythefuckdididothis_sob = newValue == true ? "1" : "0";
    this.json["IS_WIDE"] = whythefuckdididothis_sob;
    this.save(this.json);
  }
  /**
   * Forces waveforms to be off in the videomaker.
   */
  get saveLogFiles() {
    return this.json["SAVE_LOG_FILES"];
  }
  set saveLogFiles(newValue) {
    this.json["SAVE_LOG_FILES"] = newValue;
    this.save(this.json);
  }
  /**
   * Automatically hides the navbar instead of keeping it always visible.
   */
  get hideNavbar() {
    return this.json["HIDE_NAVBAR"];
  }
  set hideNavbar(newValue) {
    this.json["HIDE_NAVBAR"] = newValue;
    this.save(this.json);
  }
  /**
   * watermark id to use when saving movies
   */
  get defaultWatermark() {
    return this.json["DEFAULT_WATERMARK"];
  }
  set defaultWatermark(newValue) {
    this.json["DEFAULT_WATERMARK"] = newValue;
    this.save(this.json);
  }
};
var settings_default = Settings.instance;

// src/main/server/index.ts
var import_http2 = __toESM(require("http"));
var import_httpz10 = __toESM(require_lib());

// src/main/server/middlewares/req.body.ts
var import_formidable = __toESM(require("formidable"));
async function reqBody(req, res, next) {
  req.body = {};
  if (req.method == "POST")
    await new Promise((resolve2, reject2) => new import_formidable.default.IncomingForm().parse(
      req,
      async (e, f, files) => {
        req.body = f;
        req.files = files;
        resolve2(null);
      }
    ));
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
}

// src/main/server/middlewares/res.log.ts
async function resLog(req, res, next) {
  console.log(`${req.method} [${(/* @__PURE__ */ new Date()).toISOString()}] ${req.parsedUrl.pathname}`);
  res.log = (toLog) => {
    console.log(`${" ".repeat(req.method.length - 2)} * [${(/* @__PURE__ */ new Date()).toISOString()}] ${toLog}`);
  };
  await next();
}

// src/main/server/routes/index.ts
var import_electron = require("electron");
var import_httpz9 = __toESM(require_lib());
var import_path14 = require("path");

// src/main/server/models/asset.ts
var import_fs4 = __toESM(require("fs"));

// src/main/storage/database.ts
var import_crypto = __toESM(require("crypto"));
var import_fs3 = require("fs");
var import_path3 = require("path");
var Database = class _Database {
  constructor() {
    this.path = (0, import_path3.join)(directories_default.saved, "database.json");
    this.json = {
      version: "2.1.0",
      assets: [],
      movies: [],
      movie_folders: [],
      watermarks: []
    };
    if (!(0, import_fs3.existsSync)(this.path)) {
      console.warn("Database doesn't exist! Creating...");
      this.save(this.json);
      try {
        this.refresh();
      } catch (e) {
        console.error("Something is extremely awfully horribly terribly preposterously crazily insanely madly wrong. You may be in a read-only system/admin folder.");
        process.exit(1);
      }
    }
    this.refresh();
    if (!this.json.version) {
      this.json.version = "2.0.0";
    }
    if (this.json.version == "2.0.0") {
      const oldVer = this.json.version;
      this.json.version = "2.1.0";
      this.json.movie_folders = [];
      const watermarks = this.select("assets", {
        type: "watermark"
      });
      this.json.watermarks = watermarks.map((w) => ({
        id: w.id
      }));
      this.save(this.json);
      console.log(`Database upgraded from ${oldVer} to v2.1.0!`);
    }
  }
  static get instance() {
    if (!_Database._instance) {
      _Database._instance = new _Database();
    }
    return _Database._instance;
  }
  /**
   * refreshes this.json using the this.json in its current state
   */
  refresh() {
    const data = (0, import_fs3.readFileSync)(this.path);
    this.json = JSON.parse(data.toString());
  }
  /**
   * saves this.json into the database.json file
   * @param newData
   */
  save(newData) {
    try {
      (0, import_fs3.writeFileSync)(this.path, JSON.stringify(newData, null, "	"));
    } catch (err) {
      console.error("Error saving DB:", err);
    }
  }
  /**
   * deletes a field from the database
   * @param from category to select from
   * @param id id to look for
   * @returns did it work or not
   */
  delete(from, id) {
    const object = this.get(from, id);
    if (object == false) {
      return false;
    }
    const index = object.index;
    this.json[from].splice(index, 1);
    this.save(this.json);
    return true;
  }
  /**
   * returns an object from the database
   * @param from category to select from
   * @param id id to look for
   * @returns returns object if it worked, false if it didn't
   */
  get(from, id) {
    this.refresh();
    const category = this.json[from];
    let index;
    const object = category.find((i, ind) => {
      if (i.id == id) {
        index = ind;
        return true;
      }
    });
    if (!object) {
      return false;
    }
    return {
      data: object,
      index
    };
  }
  /**
   * Adds another field to the database.
   * @param into Category to insert into.
   * @param data Data to insert.
   */
  insert(into, data) {
    this.refresh();
    this.json[into].unshift(data);
    this.save(this.json);
  }
  /**
   * Returns the database.
   * @param from Category to select from.
   * @param where Parameters for each key.
   */
  select(from, where) {
    this.refresh();
    const category = this.json[from];
    const filtered = category.filter((val) => {
      for (const [key, value] of Object.entries(where || {})) {
        if (typeof value == "object") {
          return value.includes((val[key] || "").toString());
        }
        if (val[key] && val[key] != value) {
          return false;
        }
      }
      return true;
    });
    return filtered;
  }
  /**
   * Updates a field from the database.
   * @param from Category to select from.
   * @param id Id to look for.
   * @param data New data to save.
   * @returns did it work or not
   */
  update(from, id, data) {
    const object = this.get(from, id);
    if (object == false) {
      return false;
    }
    const index = object.index;
    Object.assign(this.json[from][index], data);
    this.save(this.json);
    return true;
  }
};
function generateId() {
  return import_crypto.default.randomBytes(4).toString("hex");
}
var database_default = Database.instance;

// src/main/server/models/asset.ts
var import_path4 = __toESM(require("path"));
var header = '<?xml version="1.0" encoding="utf-8"?>';
var AssetModel = class {
  /**
   * Deletes an asset.
   * @param id Asset ID
   */
  static delete(id) {
    const asset = database_default.get("assets", id);
    if (!asset) {
      throw "404";
    }
    database_default.delete("assets", id);
    const { type, subtype } = asset.data;
    if (type == "char") id += ".xml";
    import_fs4.default.unlinkSync(import_path4.default.join(this.folder, id));
    if (type == "char" || subtype == "video") {
      const thumbId = id.slice(0, -3) + "png";
      import_fs4.default.unlinkSync(import_path4.default.join(this.folder, thumbId));
    }
  }
  static load(id, returnBuffer = false) {
    if (!this.exists(id)) {
      throw "404";
    }
    const filepath = import_path4.default.join(this.folder, id);
    let data;
    if (returnBuffer) {
      data = import_fs4.default.readFileSync(filepath);
    } else {
      data = import_fs4.default.createReadStream(filepath);
    }
    return data;
  }
  static list(param1, param2) {
    let filters, returnXml;
    if (typeof param1 == "boolean") {
      filters = null;
      returnXml = param1 || false;
    } else if (typeof param1 == "object") {
      filters = param1;
      if (typeof param2 == "boolean") {
        returnXml = param2;
      }
    }
    const files = database_default.select("assets", filters);
    if (returnXml) {
      return `${header}<ugc more="0">${files.map(this.meta2Xml).join("")}</ugc>`;
    }
    return files;
  }
  /**
   * returns the info of an asset, throws 404 if it doesn't
   * @param id Asset ID
   */
  static getInfo(id) {
    const info = database_default.get("assets", id);
    if (info == false) {
      throw "404";
    }
    return info.data;
  }
  /**
   * updates asset info, throws 404 if asset doesn't exist
   */
  static updateInfo(id, info) {
    const success = database_default.update("assets", id, info);
    if (!success) {
      throw "404";
    }
  }
  /**
   * checks if an asset exists by its id
   * @param id Asset ID
   * @param checkDBInstead check using the database instead of the existence of a file
   */
  static exists(id, checkDBInstead = false) {
    if (checkDBInstead) {
      const asset = database_default.get("assets", id);
      return asset != false;
    }
    const filepath = import_path4.default.join(this.folder, id);
    const exists = import_fs4.default.existsSync(filepath);
    return exists;
  }
  /**
   * converts an asset or starter object to a theme xml node
   * @param v asset or starter object
   * @returns theme xml node with the asset information
   */
  static meta2Xml(v) {
    const apiServer = `${"http://127.0.0.1"}:${"4343"}`;
    v.title = (v.title || "").replace(/"/g, "&quot;");
    let xml2;
    switch (v.type) {
      case "char": {
        xml2 = `<char id="${v.id}" enc_asset_id="${v.id}" name="${v.title || "Untitled"}" cc_theme_id="${v.themeId}" thumbnail_url="${apiServer}/assets/${v.id}.png" copyable="Y"><tags>${v.tags || ""}</tags></char>`;
        break;
      }
      case "bg": {
        xml2 = `<background subtype="0" id="${v.id}" enc_asset_id="${v.id}" name="${v.title}" enable="Y" asset_url="${apiServer}/assets/${v.id}"/>`;
        break;
      }
      case "movie": {
        xml2 = `<movie id="${v.id}" enc_asset_id="${v.id}" numScene="${v.sceneCount}" title="${v.title}" thumbnail_url="${apiServer}/file/movie/thumb/${v.id}"><tags></tags></movie>`;
        break;
      }
      case "prop": {
        if (v.subtype == "video") {
          xml2 = `<prop subtype="video" id="${v.id}" enc_asset_id="${v.id}" name="${v.title}" enable="Y" placeable="1" facing="left" width="${v.width}" height="${v.height}" asset_url="${apiServer}/assets/${v.id}" thumbnail_url="${apiServer}/assets/${v.id.slice(0, -3) + "png"}"/>`;
        } else {
          xml2 = `<prop subtype="0" id="${v.id}" enc_asset_id="${v.id}" name="${v.title}" enable="Y" ${v.ptype}="1" facing="left" width="0" height="0" asset_url="${apiServer}/assets/${v.id}"/>`;
        }
        break;
      }
      case "sound": {
        xml2 = `<sound subtype="${v.subtype}" id="${v.id}" enc_asset_id="${v.id}" name="${v.title}" enable="Y" duration="${v.duration}" downloadtype="progressive"/>`;
        break;
      }
      default: {
        throw new Error("Asset type is invalid.");
      }
    }
    return xml2;
  }
  /**
   * Saves an asset.
   * @param data read stream, buffer, or file path
   * @param idOrExt asset file extension, or a predetermined id including the ext
   * @param info information about the asset. id, name, type, etc
   */
  static save(data, idOrExt, info) {
    return new Promise((res, rej) => {
      if (idOrExt.includes(".")) {
        info.id = idOrExt;
      } else {
        info.id = `${generateId()}.${idOrExt}`;
      }
      database_default.insert("assets", info);
      let writeStream = import_fs4.default.createWriteStream(import_path4.default.join(this.folder, info.id));
      if (Buffer.isBuffer(data)) {
        writeStream.write(data, (e) => {
          if (e && e != null) return rej(e);
          res(info.id);
        });
      } else {
        if (typeof data == "string") {
          data = import_fs4.default.createReadStream(data);
          data.pause();
        }
        data.resume();
        data.pipe(writeStream);
        data.on("end", () => res(info.id));
      }
    });
  }
};
AssetModel.folder = directories_default.asset;

// src/main/server/routes/asset.ts
var import_file_type = __toESM(require_file_type());
var import_fluent_ffmpeg2 = __toESM(require_fluent_ffmpeg2());
var import_ffmpeg2 = require("@ffmpeg-installer/ffmpeg");
var import_ffprobe = require("@ffprobe-installer/ffprobe");

// src/main/server/data/allowed_file_types.json
var allowed_file_types_default = {
  bg: [
    "gif",
    "jpg",
    "png",
    "swf",
    "tif",
    "webp"
  ],
  watermark: [
    "gif",
    "jpg",
    "png",
    "swf",
    "tif",
    "webp"
  ],
  prop: [
    "gif",
    "jpg",
    "png",
    "swf",
    "tif",
    "webp"
  ],
  sound: [
    "asf",
    "flac",
    "ogg",
    "m4a",
    "mp3",
    "wav",
    "wma",
    "asf",
    "avi",
    "mkv",
    "mov",
    "mp4",
    "webm",
    "wmv"
  ],
  video: [
    "asf",
    "avi",
    "mkv",
    "mov",
    "mp4",
    "webm",
    "wmv"
  ]
};

// src/main/server/utils/fileUtil.ts
var import_fs5 = __toESM(require("fs"));
var import_fluent_ffmpeg = __toESM(require_fluent_ffmpeg2());
var import_node_zip = __toESM(require_node_zip());
var import_ffmpeg = require("@ffmpeg-installer/ffmpeg");
import_fluent_ffmpeg.default.setFfmpegPath(import_ffmpeg.path);
var fileUtil_default = {
  /**
   * converts a readable stream to an mp3
   * @param data readable stream
   * @param fileExt input file extension
   * @returns returns a passthrough stream
   */
  convertToMp3(data, fileExt) {
    return new Promise((res, rej) => {
      const command = (0, import_fluent_ffmpeg.default)(data).inputFormat(fileExt).toFormat("mp3").audioBitrate(44e3).on("error", (err) => rej(err));
      res(command.pipe());
    });
  },
  /**
   * creates a new zip with a file inside it
   * @param fileName path to the actual file
   * @param zipName file path within the zip
   */
  zippy(fileName, zipName) {
    if (!import_fs5.default.existsSync(fileName)) {
      throw new Error(`Directory '${fileName}' doesn't exist.`);
    }
    const buffer = import_fs5.default.readFileSync(fileName);
    const zip = import_node_zip.default.create();
    this.addToZip(zip, zipName, buffer);
    return zip.zip();
  },
  /**
   * @param zip nodezip zipfile instance
   * @param zipName file path within the zip
   * @param buffer file contents
   */
  addToZip(zip, zipName, buffer) {
    zip.add(zipName, buffer);
    if (zip[zipName].crc32 < 0)
      zip[zipName].crc32 += 4294967296;
  }
};

// src/main/server/routes/asset.ts
var import_fs9 = __toESM(require("fs"));
var import_httpz = __toESM(require_lib());

// src/main/server/models/movie.ts
var import_fs8 = __toESM(require("fs"));
var import_path7 = require("path");

// src/main/server/models/char.ts
var import_fs6 = __toESM(require("fs"));
var import_path5 = __toESM(require("path"));
var CharModel = class {
  /**
   * Tries to find a character in the _SAVED folder. If there's no match, it tries to find it in the character dump.
   */
  static charXml(id) {
    try {
      try {
        return import_fs6.default.readFileSync(import_path5.default.join(this.folder, `${id}.xml`));
      } catch (err) {
        console.log(err);
        const nId = (id.slice(0, -3) + "000").padStart(9, "0");
        const chars = import_fs6.default.readFileSync(import_path5.default.join(this.baseThumbUrl, `${nId}.txt`));
        const line = chars.toString("utf8").split("\n").find((v) => v.substring(0, 3) == id.slice(-3));
        if (line) {
          return Buffer.from(line.substring(3));
        }
        throw "404";
      }
    } catch (err) {
      console.log(err);
      throw "404";
    }
  }
  /**
   * saves the character and its metadata
   * @param xml a buffer of a character xml
   * @param info character metadata
   * @returns char id
   */
  static save(xml2, info) {
    info.id || (info.id = generateId());
    database_default.insert("assets", info);
    if (!this.isSkeleton(info.themeId) && xml2.indexOf('version="2.0"') == -1) {
      const end = xml2.indexOf(">", xml2.indexOf("<cc_char"));
      xml2 = Buffer.concat([
        xml2.subarray(0, end),
        Buffer.from(' version="2.0"'),
        xml2.subarray(end)
      ]);
    }
    import_fs6.default.writeFileSync(import_path5.default.join(this.folder, `${info.id}.xml`), xml2);
    return info.id;
  }
  /**
   * saves a character thumbnail
   * @param id the character id
   * @param thumb a thumbnail of the character in PNG format
   */
  static saveThumb(id, thumb) {
    import_fs6.default.writeFileSync(import_path5.default.join(this.folder, `${id}.png`), thumb);
  }
  /**
   * checks if a character exists
   * @returns does it exist?
   */
  static exists(id) {
    try {
      this.charXml(id);
      return true;
    } catch (err) {
      return false;
    }
  }
  /**
   * Looks for a theme in a character XML.
   * @param charXml XML of the character to save
   * @returns theme id
   */
  static getThemeId(charXml) {
    const beg = charXml.indexOf(`theme_id="`) + 10;
    const end = charXml.indexOf(`"`, beg);
    return charXml.subarray(beg, end).toString();
  }
  /**
   * checks if a cc_theme is a skeleton theme
   */
  static isSkeleton(themeId) {
    switch (themeId) {
      case "cctoonadventure":
      case "family":
        return true;
    }
    return false;
  }
};
CharModel.folder = directories_default.asset;
CharModel.baseThumbUrl = import_path5.default.join(directories_default.static, "/characters");

// src/main/server/utils/movieParser.ts
var import_fs7 = __toESM(require("fs"));
var import_node_zip2 = __toESM(require_node_zip());
var import_path6 = __toESM(require("path"));
var import_xmldoc = __toESM(require_xmldoc2());
var source = import_path6.default.join(__dirname, "../resources/static", "/static/ad44370a650793d9");
var store = import_path6.default.join(__dirname, "../resources/static", "/store/3a981f5cb2739137");
var header2 = '<?xml version="1.0" encoding="utf-8"?>';
function fontId2File(font) {
  switch (font) {
    case "Blambot Casual":
      return "FontFileCasual";
    case "BadaBoom BB":
      return "FontFileBoom";
    case "Entrails BB":
      return "FontFileEntrails";
    case "Tokyo Robot Intl BB":
      return "FontFileTokyo";
    case "Accidental Presidency":
      return "FontFileAccidental";
    case "Budmo Jiggler":
      return "FontFileBJiggler";
    case "Budmo Jigglish":
      return "FontFileBJigglish";
    case "Existence Light":
      return "FontFileExistence";
    case "HeartlandRegular":
      return "FontFileHeartland";
    case "Honey Script":
      return "FontFileHoney";
    case "I hate Comic Sans":
      return "FontFileIHate";
    case "loco tv":
      return "FontFileLocotv";
    case "Mail Ray Stuff":
      return "FontFileMailRay";
    case "Mia's Scribblings ~":
      return "FontFileMia";
    case "Coming Soon":
      return "FontFileCSoon";
    case "Lilita One":
      return "FontFileLOne";
    case "Telex Regular":
      return "FontFileTelex";
    case "":
    case null:
      return "";
    default:
      return `FontFile${font.replace(/\s/g, "")}`;
  }
}
function stream2Buffer(readStream) {
  return new Promise((res, rej) => {
    let buffers = [];
    readStream.on("data", (c) => buffers.push(c));
    readStream.on("end", () => res(Buffer.concat(buffers)));
  });
}
var movieParser_default = {
  /**
   * Parses a movie XML by adding files to a ZIP.
   * @param xmlBuffer movie xml
   * @param thumbBuffer thumbnail
   */
  async pack(xmlBuffer, thumbBuffer) {
    var _a, _b, _c, _d;
    if (xmlBuffer.length == 0) throw null;
    const zip = import_node_zip2.default.create();
    const themes = { common: true };
    let ugc = `${header2}<theme id="ugc" name="ugc">`;
    let changesMade = false;
    async function basicParse(file, type, subtype) {
      const pieces = file.split(".");
      const themeId = pieces[0];
      const ext = pieces.pop();
      pieces[pieces.length - 1] += "." + ext;
      pieces.splice(1, 0, type);
      const filename = pieces.join(".");
      let buffer;
      try {
        if (themeId == "ugc") {
          const id = pieces[2];
          buffer = AssetModel.load(id, true);
          const assetMeta = database_default.get("assets", id);
          if (!assetMeta) {
            throw new Error(`Asset #${id} is in the XML, but it does not exist.`);
          }
          ugc += AssetModel.meta2Xml(assetMeta.data);
          if (type == "prop" && subtype == "video") {
            pieces[2] = pieces[2].slice(0, -3) + "png";
            const filename2 = pieces.join(".");
            const buffer2 = AssetModel.load(pieces[2], true);
            fileUtil_default.addToZip(zip, filename2, buffer2);
          }
        } else {
          if (type == "prop" && pieces.indexOf("head") > -1) {
            pieces[1] = "char";
          }
          const filepath = `${store}/${pieces.join("/")}`;
          buffer = import_fs7.default.readFileSync(filepath);
        }
      } catch (e) {
        console.error(`WARNING: Asset failed to load! It will be commented out for future playback.`);
        return false;
      }
      fileUtil_default.addToZip(zip, filename, buffer);
      themes[themeId] = true;
      return true;
    }
    const film = new import_xmldoc.XmlDocument(xmlBuffer.toString());
    for (const eI in film.children) {
      const elem = film.children[eI];
      switch (elem.name) {
        case "sound": {
          const file = (_a = elem.childNamed("sfile")) == null ? void 0 : _a.val;
          if (!file) continue;
          const success = await basicParse(file, elem.name);
          if (!success) {
            film.children[eI].name = "ELEMENT";
            film.children[eI].attr = {};
            changesMade = true;
          }
          break;
        }
        case "scene": {
          for (const e2I in elem.children) {
            const elem2 = elem.children[e2I];
            let tag = elem2.name;
            if (tag == "effectAsset") tag = "effect";
            switch (tag) {
              case "durationSetting":
              case "trans":
                break;
              case "bg":
              case "effect":
              case "prop": {
                const file = (_b = elem2.childNamed("file")) == null ? void 0 : _b.val;
                if (!file) continue;
                const success = await basicParse(file, tag, elem2.attr.subtype);
                if (!success) {
                  elem.children[e2I].name = "ELEMENT";
                  elem.children[e2I].attr = {};
                  changesMade = true;
                }
                break;
              }
              case "char": {
                let file = (_c = elem2.childNamed("action")) == null ? void 0 : _c.val;
                if (!file) continue;
                const pieces = file.split(".");
                const themeId = pieces[0];
                const ext = pieces.pop();
                pieces[pieces.length - 1] += "." + ext;
                pieces.splice(1, 0, elem2.name);
                if (themeId == "ugc") {
                  pieces.splice(3, 1);
                  const id = pieces[2];
                  try {
                    const charXml = CharModel.charXml(id);
                    const filename = pieces.join(".");
                    ugc += AssetModel.meta2Xml({
                      // i can't just select the character data because of stock chars :(
                      id,
                      type: "char",
                      themeId: CharModel.getThemeId(charXml)
                    });
                    fileUtil_default.addToZip(zip, filename + ".xml", charXml);
                  } catch (e) {
                    elem.children[e2I].name = "ELEMENT";
                    elem.children[e2I].attr = {};
                    changesMade = true;
                  }
                } else {
                  const filepath = `${store}/${pieces.join("/")}`;
                  const filename = pieces.join(".");
                  try {
                    fileUtil_default.addToZip(zip, filename, import_fs7.default.readFileSync(filepath));
                  } catch (e) {
                    elem.children[e2I].name = "ELEMENT";
                    elem.children[e2I].attr = {};
                    changesMade = true;
                  }
                }
                for (const e3I in elem2.children) {
                  const elem3 = elem2.children[e3I];
                  if (!elem3.children) continue;
                  file = (_d = elem3.childNamed("file")) == null ? void 0 : _d.val;
                  if (!file) continue;
                  const pieces2 = file.split(".");
                  if (elem3.name != "head") {
                    const success = await basicParse(file, "prop");
                    if (!success) {
                      elem2.children[e3I].name = "ELEMENT";
                      elem2.children[e3I].attr = {};
                      changesMade = true;
                    }
                  } else {
                    if (pieces2[0] == "ugc") continue;
                    pieces2.pop(), pieces2.splice(1, 0, "char");
                    const filepath = `${store}/${pieces2.join("/")}.swf`;
                    pieces2.splice(1, 1, "prop");
                    const filename = `${pieces2.join(".")}.swf`;
                    try {
                      fileUtil_default.addToZip(zip, filename, import_fs7.default.readFileSync(filepath));
                    } catch (e) {
                      elem2.children[e3I].name = "ELEMENT";
                      elem2.children[e3I].attr = {};
                      changesMade = true;
                    }
                  }
                  themes[pieces2[0]] = true;
                }
                themes[themeId] = true;
                break;
              }
              case "bubbleAsset": {
                const bubble = elem2.childNamed("bubble");
                const text = bubble.childNamed("text");
                if (text.attr.font == "Arial") continue;
                const filename = `${fontId2File(text.attr.font)}.swf`;
                const filepath = `${source}/go/font/${filename}`;
                fileUtil_default.addToZip(zip, filename, import_fs7.default.readFileSync(filepath));
                break;
              }
            }
          }
          break;
        }
      }
    }
    if (themes.family) {
      delete themes.family;
      themes.custom = true;
    }
    if (themes.cc2) {
      delete themes.cc2;
      themes.action = true;
    }
    const themeKs = Object.keys(themes);
    themeKs.forEach((themeId) => {
      if (themeId == "ugc") return;
      const xmlPath = `${store}/${themeId}/theme.xml`;
      const file = import_fs7.default.readFileSync(xmlPath);
      fileUtil_default.addToZip(zip, `${themeId}.xml`, file);
    });
    fileUtil_default.addToZip(zip, "themelist.xml", Buffer.from(
      `${header2}<themes>${themeKs.map((t) => `<theme>${t}</theme>`).join("")}</themes>`
    ));
    fileUtil_default.addToZip(zip, "ugc.xml", Buffer.from(ugc + "</theme>"));
    if (thumbBuffer) {
      fileUtil_default.addToZip(zip, "thumbnail.png", thumbBuffer);
    }
    if (changesMade) {
      xmlBuffer = Buffer.from(film.toString());
    }
    fileUtil_default.addToZip(zip, "movie.xml", xmlBuffer);
    return await zip.zip();
  },
  /**
   * @
   */
  async extractAudioTimes(xmlBuffer) {
    const film = new import_xmldoc.XmlDocument(xmlBuffer.toString());
    let audios = [];
    for (const eI in film.children) {
      const elem = film.children[eI];
      if (elem.name !== "sound") continue;
      audios.push(elem);
    }
    return audios.map((v) => {
      var _a, _b;
      const pieces = v.childNamed("sfile").val.split(".");
      const themeId = pieces[0];
      const ext = pieces.pop();
      pieces[pieces.length - 1] += "." + ext;
      pieces.splice(1, 0, "sound");
      let filepath;
      if (themeId == "ugc") {
        filepath = import_path6.default.join(AssetModel.folder, pieces[pieces.length - 1]);
      } else {
        filepath = import_path6.default.join(store, pieces.join("/"));
      }
      return {
        filepath,
        start: +v.childNamed("start").val,
        stop: +v.childNamed("stop").val,
        trimStart: +((_a = v.childNamed("trimStart")) == null ? void 0 : _a.val) || 0,
        trimEnd: +((_b = v.childNamed("trimEnd")) == null ? void 0 : _b.val) || 0,
        fadeIn: {
          duration: +v.childNamed("fadein").attr.duration,
          vol: +v.childNamed("fadein").attr.vol
        },
        fadeOut: {
          duration: +v.childNamed("fadeout").attr.duration,
          vol: +v.childNamed("fadeout").attr.vol
        }
      };
    });
  },
  /**
   * unpacks a movie zip returns movie xml
   * @param body body zip
   * @returns [moviexml buffer, movie thumb buffer]
   */
  async unpack(body) {
    const zip = import_node_zip2.default.unzip(body);
    const ugcStream = zip["ugc.xml"].toReadStream();
    const ugcBuffer = await stream2Buffer(ugcStream);
    const ugc = new import_xmldoc.XmlDocument(ugcBuffer.toString());
    for (const eI in ugc.children) {
      const elem = ugc.children[eI];
      switch (elem.name) {
        case "background": {
          if (!AssetModel.exists(elem.attr.id)) {
            const readStream2 = zip[`ugc.bg.${elem.attr.id}`].toReadStream();
            const buffer2 = await stream2Buffer(readStream2);
            AssetModel.save(buffer2, elem.attr.id, {
              type: "bg",
              subtype: "0",
              title: elem.attr.name,
              id: "c55fb6c.swf"
            });
          }
          break;
        }
        case "prop": {
          if (!AssetModel.exists(elem.attr.id)) {
            if (elem.attr.subtype == "video") {
              const readStream2 = zip[`ugc.prop.${elem.attr.id}`].toReadStream();
              const buffer2 = await stream2Buffer(readStream2);
              AssetModel.save(buffer2, elem.attr.id, {
                type: "prop",
                subtype: "video",
                title: elem.attr.name,
                width: +elem.attr.width,
                height: +elem.attr.height,
                id: elem.attr.id
              });
              const readStream22 = zip[`ugc.prop.${elem.attr.id.slice(0, -4)}.png`].toReadStream();
              const buffer22 = await stream2Buffer(readStream22);
              import_fs7.default.writeFileSync(import_path6.default.join(
                __dirname,
                "../../",
                AssetModel.folder,
                elem.attr.id.slice(0, -4) + ".png"
              ), buffer22);
            } else {
              const readStream2 = zip[`ugc.prop.${elem.attr.id}`].toReadStream();
              const buffer2 = await stream2Buffer(readStream2);
              AssetModel.save(buffer2, elem.attr.id, {
                type: "prop",
                subtype: "0",
                title: elem.attr.name,
                ptype: elem.attr.wearable == "1" ? "wearable" : elem.attr.holdable == "1" ? "holdable" : "placeable",
                id: elem.attr.id
              });
            }
          }
          break;
        }
        case "char": {
          if (!CharModel.exists(elem.attr.id)) {
            const readStream2 = zip[`ugc.char.${elem.attr.id}.xml`].toReadStream();
            const buffer2 = await stream2Buffer(readStream2);
            CharModel.save(buffer2, {
              type: "char",
              subtype: "0",
              title: elem.attr.name,
              themeId: CharModel.getThemeId(buffer2),
              id: elem.attr.id
            });
          }
          break;
        }
        case "sound": {
          switch (elem.attr.subtype) {
            case "bgmusic":
            case "soundeffect":
            case "voiceover":
            case "tts":
              break;
            default:
              continue;
          }
          if (!AssetModel.exists(elem.attr.id)) {
            const readStream2 = zip[`ugc.${elem.name}.${elem.attr.id}`].toReadStream();
            const buffer2 = await stream2Buffer(readStream2);
            AssetModel.save(buffer2, elem.attr.id, {
              duration: +elem.attr.duration,
              type: elem.name,
              subtype: elem.attr.subtype,
              title: elem.attr.name,
              id: elem.attr.id
            });
          }
          break;
        }
      }
    }
    const readStream = zip["movie.xml"].toReadStream();
    const buffer = await stream2Buffer(readStream);
    let thumbBuffer = Buffer.from([0]);
    if (zip["thumbnail.png"]) {
      const readStream2 = zip["thumbnail.png"].toReadStream();
      thumbBuffer = await stream2Buffer(readStream2);
    }
    return [buffer, thumbBuffer];
  }
};

// src/main/server/models/movie.ts
var MovieModel = class {
  /**
   * deletes a movie do i really have to explain this to you
   * @param id movie id
   */
  static delete(id) {
    return new Promise((res, rej) => {
      if (database_default.get("movies", id)) {
        database_default.delete("movies", id);
      } else if (database_default.select("assets", {
        id,
        type: "movie"
      }).length > 0) {
        database_default.delete("assets", id);
      } else {
        return rej("404");
      }
      import_fs8.default.unlinkSync((0, import_path7.join)(this.folder, id + ".xml"));
      import_fs8.default.unlinkSync((0, import_path7.join)(this.folder, id + ".png"));
      res();
    });
  }
  /**
   * packs a movie into a zip to be loaded by the videomaker
   * @param id movie id
   * @returns zip file containing the movie
   */
  static async packMovie(id) {
    if (!this.exists(id)) {
      throw "404";
    }
    const filepath = (0, import_path7.join)(this.folder, id);
    const xml2 = import_fs8.default.readFileSync(filepath + ".xml");
    const thumbPath = filepath + ".png";
    let thumbnail;
    if (import_fs8.default.existsSync(thumbPath)) {
      thumbnail = import_fs8.default.readFileSync(thumbPath);
    }
    const zipped = await movieParser_default.pack(xml2, thumbnail);
    return zipped;
  }
  /*
  extraction
  */
  /**
   * extracts audio information from a movie xml
   * @param id movie id
   * @returns list of objects representing audio clips and how they
   * should be played
   */
  static async extractAudioTimes(id) {
    if (!this.exists(id)) {
      throw "404";
    }
    const filepath = (0, import_path7.join)(this.folder, `${id}.xml`);
    const xml2 = import_fs8.default.readFileSync(filepath);
    const audio = await movieParser_default.extractAudioTimes(xml2);
    return audio;
  }
  /**
   * Gets movie metadata from an XML.
   * @param id movie id
   * @returns movie information 
   */
  static async extractMeta(id) {
    const filepath = (0, import_path7.join)(this.folder, `${id}.xml`);
    if (!import_fs8.default.existsSync(filepath)) {
      throw "404";
    }
    const buffer = import_fs8.default.readFileSync(filepath);
    let title = buffer.subarray(
      buffer.indexOf("<title>") + 16,
      buffer.indexOf("]]></title>")
    ).toString().trim();
    if (title.length == 0) {
      title = "Untitled";
    }
    const durBeg = buffer.indexOf('duration="') + 10;
    const duration = Number.parseFloat(buffer.subarray(
      durBeg,
      buffer.indexOf('"', durBeg)
    ).toString().trim());
    const min = ("" + ~~(duration / 60)).padStart(2, "0");
    const sec = ("" + ~~(duration % 60)).padStart(2, "0");
    const durationStr = `${min}:${sec}`;
    let count = 0;
    let pos = buffer.indexOf("<scene id=");
    while (pos > -1) {
      count++;
      pos = buffer.indexOf("<scene id=", pos + 10);
    }
    return {
      id,
      duration,
      title,
      date: import_fs8.default.statSync(filepath).mtime,
      durationString: durationStr,
      sceneCount: count
    };
  }
  /**
   * what do you think
   * @param xml the movie xml
   * @param thumb movie thumbnail in .png format
   * @param id movie id, if overwriting an old one
   * @param saveAsStarter
   * @returns movie id
   */
  static save(xml2, thumbnail, id, saveAsStarter) {
    return new Promise(async (res, rej) => {
      const newMovie = !id;
      if (!newMovie && !this.exists(id)) {
        return rej("404");
      }
      id || (id = generateId());
      if (thumbnail) {
        import_fs8.default.writeFileSync((0, import_path7.join)(this.folder, id + ".png"), thumbnail);
      }
      import_fs8.default.writeFileSync((0, import_path7.join)(this.folder, id + ".xml"), xml2);
      const meta = await this.extractMeta(id);
      let dbCat;
      const info = {
        id,
        duration: meta.durationString,
        date: meta.date.toISOString(),
        title: meta.title,
        sceneCount: meta.sceneCount
      };
      if (settings_default.defaultWatermark != "none") {
        info.watermark = settings_default.defaultWatermark;
      }
      if (
        // new starter
        newMovie && saveAsStarter || database_default.select("assets", {
          id,
          type: "movie"
        }).length > 0
      ) {
        info.type = "movie";
        dbCat = "assets";
      } else {
        dbCat = "movies";
      }
      if (!database_default.update(dbCat, id, info)) {
        console.log("Models.movie#save: Inserting movie into database...");
        database_default.insert(dbCat, info);
      }
      res(id);
    });
  }
  /**
   * assigns a watermark to a movie
   * @param mId movie id
   * @param wId watermark id
   */
  static setWatermark(mId, wId) {
    return database_default.update("movies", mId, { watermark: wId });
  }
  /**
   * moves a selection of movies or folders to a target folder
   * throws '404' if target folder doesn't exist
   * @param movies list of movie ids
   * @param movieFolders list of movie folders
   * @param targetFolderId target folder to move selection to
   */
  static moveToFolder({
    movieIds,
    movieFolderIds
  }, targetFolderId) {
    if (targetFolderId == "/") {
      targetFolderId = void 0;
    } else {
      if (!database_default.get("movie_folders", targetFolderId)) {
        throw "t-404";
      }
    }
    for (const movieId of movieIds) {
      const success = database_default.update("movies", movieId, {
        parent_id: targetFolderId
      });
      if (!success) {
        throw "m-404";
      }
    }
    for (const folderId of movieFolderIds) {
      const success = database_default.update("movie_folders", folderId, {
        parent_id: targetFolderId
      });
      if (!success) {
        throw "f-404";
      }
    }
  }
  /**
   * renames a folder
   * @param path folder path
   * @param newName new folder name
   */
  static renameFolder(path10, newName) {
    let movies = database_default.select("movies");
    movies = movies.filter((m) => m.parent_id && m.parent_id.startsWith(path10));
    console.log(path10);
    for (const movie of movies) {
      const index = path10.length;
      const folders = movie.parent_id.substring(index + 1).split("/");
      const pathBase = path10.split("/").slice(0, -1);
      let newPath = "";
      if (pathBase.length > 0) {
        newPath = pathBase.join("/") + "/";
      }
      newPath += newName;
      if (folders.length > 0) {
        newPath += folders.map((v) => v != "" ? "/" + v : "");
      }
      database_default.update("movies", movie.id, { parent_id: newPath });
    }
  }
  /**
   * deletes a folder by moving all moves to parent
   * @param path folder path
   */
  static deleteFolder(path10) {
    let newParent = path10.split("/").slice(0, -1).join("/") ?? "";
    const movies = database_default.select("movies").filter((m) => {
      return m.parent_id && m.parent_id.startsWith(path10);
    });
    const ids = movies.map((m) => [m.id, m.parent_id]);
    for (const [id, path11] of ids) {
      let index;
      if (newParent.length == 0) {
        index = 0;
      } else {
        index = path11.indexOf(newParent) + newParent.length;
      }
      const newPath = path11.substring(0, index);
      database_default.update("movies", id, { parent_id: newPath });
    }
  }
  /**
   * checks if a movie exists
   * @param id movie id
   * @returns whether it exists or not
   */
  static exists(id) {
    if (!database_default.get("movies", id) && database_default.select("assets", {
      id,
      type: "movie"
    }).length <= 0) {
      return false;
    }
    return true;
  }
  /**
   * returns a movie thumbnail stream. throws "404" if movie doesn't exist
   * @param id movie id
   */
  static thumb(id) {
    const filepath = (0, import_path7.join)(this.folder, `${id}.png`);
    if (import_fs8.default.existsSync(filepath)) {
      const readStream = import_fs8.default.createReadStream(filepath);
      return readStream;
    } else {
      throw "404";
    }
  }
  /**
   * unpacks a movie zip
   * @param body zip containing the movie and its assets
   * @param isStarter is the movie being uploaded as a starter
   * @returns movie id
   */
  static upload(body, isStarter = false) {
    return new Promise(async (res, rej) => {
      const id = generateId();
      const [xml2, thumb] = await movieParser_default.unpack(body);
      import_fs8.default.writeFileSync((0, import_path7.join)(this.folder, `${id}.xml`), xml2);
      import_fs8.default.writeFileSync((0, import_path7.join)(this.folder, `${id}.png`), thumb);
      this.extractMeta(id).then((meta) => {
        let dbCategory;
        const info = {
          id,
          duration: meta.durationString,
          date: meta.date.toISOString(),
          title: meta.title,
          sceneCount: meta.sceneCount
        };
        if (isStarter) {
          info.type = "movie";
          dbCategory = "assets";
        } else {
          dbCategory = "movies";
        }
        database_default.insert(dbCategory, info);
        res(id);
      });
    });
  }
};
MovieModel.folder = directories_default.saved;

// src/main/server/routes/asset.ts
var import_mp3_duration = __toESM(require_mp3_duration());
var import_path8 = __toESM(require("path"));
var import_util = require("util");
var import_sharp = __toESM(require("sharp"));
var import_tempfile = __toESM(require_tempfile());
import_fluent_ffmpeg2.default.setFfmpegPath(import_ffmpeg2.path);
import_fluent_ffmpeg2.default.setFfprobePath(import_ffprobe.path);
var group = new import_httpz.default.Group();
group.route("POST", "/api_v2/asset/delete/", (req, res) => {
  const id = req.body.data.id || req.body.data.starter_id;
  if (typeof id == "undefined") {
    return res.status(400).json({ status: "error" });
  }
  try {
    const asset = AssetModel.getInfo(id);
    if (asset.type == "movie") {
      MovieModel.delete(id);
    } else {
      AssetModel.delete(id);
    }
    res.json({ status: "ok" });
  } catch (e) {
    if (e == "404") {
      return res.status(404).json({ status: "error" });
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
  }
});
group.route("GET", "/api/asset/list", (req, res) => {
  const filter = {
    type: ["bg", "prop", "sound"]
  };
  res.json(AssetModel.list(filter, false));
});
group.route("POST", "/api_v2/assets/imported", (req, res) => {
  var _a;
  if (!req.body.data.type) {
    return res.status(400).json({ msg: "Expected data.type on request body." });
  }
  if (req.body.data.type == "prop") {
    (_a = req.body.data).subtype || (_a.subtype = "0");
  }
  const filters = {
    type: req.body.data.type
  };
  if (req.body.data.subtype) filters.subtype = req.body.data.subtype;
  res.json({
    status: "ok",
    data: {
      xml: AssetModel.list(filters, true)
    }
  });
});
group.route("POST", "/goapi/getUserAssetsXml/", (req, res) => {
  if (req.body.type !== "char") {
    res.status(307).setHeader("Location", "/api_v2/assets/imported");
    return res.end();
  } else if (!req.body.themeId) {
    return res.status(400).end("1<error><code>malformed</code><message/></error>");
  }
  let themeId;
  switch (req.body.themeId) {
    case "custom":
      themeId = "family";
      break;
    case "action":
    case "animal":
    case "space":
    case "vietnam":
      themeId = "cc2";
      break;
    default:
      themeId = req.body.themeId;
  }
  const filters = {
    themeId,
    type: "char"
  };
  if (req.body.assetId && req.body.assetId !== "null") filters.id = req.body.assetId;
  res.setHeader("Content-Type", "application/xml");
  res.end(AssetModel.list(filters, true));
});
group.route("*", /^\/(assets|goapi\/getAsset)\/([\S]*)$/, (req, res, next) => {
  let id;
  switch (req.method) {
    case "GET":
      id = req.matches[2];
      break;
    case "POST":
      id = req.body.assetId;
      break;
    default:
      next();
      return;
  }
  if (!id) {
    return res.status(400).end();
  }
  try {
    const ext = id.split(".")[1] || "xml";
    const extensionIndex = [...import_file_type.extensions].indexOf(ext);
    if (extensionIndex < 0) {
      return res.status(400).end();
    }
    const mime = [...import_file_type.mimeTypes][extensionIndex];
    const readStream = AssetModel.load(id, false);
    res.setHeader("Content-Type", mime);
    readStream.pipe(res);
  } catch (e) {
    if (e == "404") {
      return res.status(404).end();
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).end();
  }
});
group.route("POST", "/api_v2/asset/get", (req, res) => {
  var _a, _b;
  const id = ((_a = req.body.data) == null ? void 0 : _a.id) ?? ((_b = req.body.data) == null ? void 0 : _b.starter_id);
  if (!id) {
    return res.status(404).json({ status: "error" });
  }
  try {
    const info = AssetModel.getInfo(id);
    const extraInfo = {
      share: { type: "none" },
      published: ""
    };
    res.json({
      status: "ok",
      data: Object.assign(info, extraInfo)
    });
  } catch (e) {
    if (e == "404") {
      return res.status(404).json({ status: "error" });
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
  }
});
group.route("POST", "/goapi/getAssetTags", (_, r) => r.json([]));
group.route("POST", "/goapi/getLatestAssetId", (_, r) => r.end(0));
group.route("POST", "/api_v2/asset/update/", (req, res) => {
  var _a, _b, _c, _d;
  const id = ((_a = req.body.data) == null ? void 0 : _a.id) ?? ((_b = req.body.data) == null ? void 0 : _b.starter_id) ?? null;
  const title = ((_c = req.body.data) == null ? void 0 : _c.title) ?? null;
  const tags = ((_d = req.body.data) == null ? void 0 : _d.tags) ?? null;
  if (!id || title === null) {
    return res.status(400).json({ status: "error" });
  }
  const update = {
    title
  };
  if (tags) {
    update.tags = tags;
  }
  try {
    AssetModel.updateInfo(id, update);
    res.json({ status: "ok" });
  } catch (e) {
    if (e == "404") {
      return res.status(404).json({ status: "error" });
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
  }
});
group.route("POST", "/api/asset/upload", async (req, res) => {
  var _a;
  const file = req.files.import;
  if (typeof file === "undefined" || !req.body.type || !req.body.subtype) {
    return res.status(400).json({ msg: "Missing required parameters." });
  }
  const { filepath } = file;
  const filename = import_path8.default.parse(file.originalFilename).name;
  const ext = (_a = await (0, import_file_type.fromFile)(filepath)) == null ? void 0 : _a.ext;
  if (typeof ext === "undefined") {
    return res.status(400).json({ msg: "File type could not be determined." });
  }
  let info = {
    type: req.body.type,
    subtype: req.body.subtype,
    title: req.body.name || filename
  }, stream2;
  const ok = info.subtype == "video" ? "video" : info.type;
  if ((allowed_file_types_default[ok] || []).indexOf(ext) < 0) {
    return res.status(400).json({ msg: "Invalid file type." });
  }
  try {
    switch (info.type) {
      // these two are very similar so they can be merged
      case "bg": {
        if (info.type == "bg" && ext != "swf") {
          stream2 = (0, import_sharp.default)(filepath).resize(550, 354, { fit: "fill" }).toFormat("png");
        } else {
          stream2 = import_fs9.default.createReadStream(filepath);
        }
        stream2.pause();
        info.id = await AssetModel.save(stream2, ext == "swf" ? ext : "png", info);
        break;
      }
      case "sound": {
        if (ext != "mp3") {
          stream2 = await fileUtil_default.convertToMp3(filepath, ext);
        } else {
          stream2 = import_fs9.default.createReadStream(filepath);
        }
        const temppath = (0, import_tempfile.default)(".mp3");
        const writeStream = import_fs9.default.createWriteStream(temppath);
        await new Promise(async (resolve2, reject2) => {
          const id = setTimeout(() => {
            writeStream.close();
            import_fs9.default.unlinkSync(temppath);
            return reject2("read stream timed out");
          }, 12e5);
          stream2.on("end", () => {
            clearTimeout(id);
            resolve2(null);
          }).pipe(writeStream);
        });
        info.duration = await (0, import_mp3_duration.default)(temppath) * 1e3;
        info.id = await AssetModel.save(temppath, "mp3", info);
        import_fs9.default.unlinkSync(temppath);
        break;
      }
      case "prop": {
        if (info.subtype == "video") {
          const asyncFfprobe = (0, import_util.promisify)(import_fluent_ffmpeg2.ffprobe);
          const data = await asyncFfprobe(filepath);
          info.width = data.streams[0].width || data.streams[1].width;
          info.height = data.streams[0].height || data.streams[1].width;
          const temppath = (0, import_tempfile.default)(".flv");
          await new Promise(async (resolve2, rej) => {
            (0, import_fluent_ffmpeg2.default)(filepath).output(temppath).on("end", resolve2).on("error", rej).run();
          });
          info.id = await AssetModel.save(temppath, "flv", info);
          const command = (0, import_fluent_ffmpeg2.default)(filepath).seek("0:00").output(import_path8.default.join(AssetModel.folder, info.id.slice(0, -3) + "png")).outputOptions("-frames", "1");
          await new Promise(async (resolve2, rej) => {
            command.on("end", resolve2).on("error", rej).run();
          });
        } else if (info.subtype == "0") {
          let { ptype } = req.body;
          switch (ptype) {
            case "placeable":
            case "wearable":
            case "holdable":
              info.ptype = ptype;
              break;
            default:
              info.ptype = "placeable";
          }
          if (ext == "webp" || ext == "tif" || ext == "avif") {
            stream2 = (0, import_sharp.default)(filepath).toFormat("png");
          } else {
            stream2 = import_fs9.default.createReadStream(filepath);
          }
          stream2.pause();
          info.id = await AssetModel.save(stream2, ext, info);
        }
        break;
      }
      default: {
        return res.status(400).json({ msg: "Invalid asset type." });
      }
    }
    res.json(info);
  } catch (e) {
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
    return;
  }
});
group.route("POST", "/goapi/saveSound/", async (req, res) => {
  var _a;
  let isRecord = req.body.bytes ? true : false;
  let filepath, ext, stream2;
  if (isRecord) {
    filepath = (0, import_tempfile.default)(".ogg");
    ext = "ogg";
    const buffer = Buffer.from(req.body.bytes, "base64");
    import_fs9.default.writeFileSync(filepath, buffer);
  } else {
    filepath = req.files.Filedata.filepath;
    ext = (_a = await (0, import_file_type.fromFile)(filepath)) == null ? void 0 : _a.ext;
    if (!ext) {
      return res.status(400).json({ msg: "File type could not be determined." });
    }
  }
  let info = {
    type: "sound",
    subtype: req.body.subtype,
    title: req.body.title
  };
  try {
    if (ext != "mp3") {
      stream2 = await fileUtil_default.convertToMp3(filepath, ext);
      filepath = (0, import_tempfile.default)(".mp3");
      const writeStream = import_fs9.default.createWriteStream(filepath);
      await new Promise((resolve2) => stream2.pipe(writeStream).on("end", resolve2));
    }
    info.duration = await (0, import_mp3_duration.default)(filepath) * 1e3;
    const id = await AssetModel.save(filepath, "mp3", info);
    res.end(
      `0<response><asset><id>${id}</id><enc_asset_id>${id}</enc_asset_id><type>sound</type><subtype>${info.subtype}</subtype><title>${info.title}</title><published>0</published><tags></tags><duration>${info.duration}</duration><downloadtype>progressive</downloadtype><file>${id}</file></asset></response>`
    );
  } catch (e) {
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
    return;
  }
});
var asset_default = group;

// src/main/server/routes/char.ts
var import_fs10 = __toESM(require("fs"));
var import_httpz2 = __toESM(require_lib());
var import_path9 = __toESM(require("path"));
var base = Buffer.alloc(1, "0");
var defaultTypes = {
  anime: "guy",
  cctoonadventure: "default",
  family: "adam"
};
var bfTypes = {
  man: "default&ft=_sticky_filter_guy",
  woman: "default&ft=_sticky_filter_girl",
  boy: "kid&ft=_sticky_filter_littleboy",
  girl: "kid&ft=_sticky_filter_littlegirl",
  heavy_man: "heavy&ft=_sticky_filter_heavyguy",
  heavy_woman: "heavy&ft=_sticky_filter_heavygirl"
};
var thumbUrl = "/thumbnails";
var group2 = new import_httpz2.default.Group();
group2.route("GET", "/api/char/list", (req, res) => {
  res.log("Retrieving character list...");
  let filter = { type: "char" };
  for (const key in req.query) {
    filter[key] = req.query[key];
  }
  return res.json(database_default.select("assets", filter));
});
group2.route("POST", "/goapi/getCcCharCompositionXml/", (req, res) => {
  const id = req.body.assetId;
  if (typeof id == "undefined") {
    return res.status(400).end("Missing one or more fields.");
  }
  console.log(`Loading character #${id}...`);
  try {
    const buf = CharModel.charXml(id);
    res.setHeader("Content-Type", "application/xml");
    res.end(Buffer.concat([base, buf]));
  } catch (err) {
    if (err == "404") {
      return res.status(404).end("1");
    }
    console.log(req.parsedUrl.pathname, "failed. Error:", err);
    res.status(500).end("1");
  }
});
group2.route("GET", /\/stock_thumbs\/([\S]+)/, (req, res) => {
  const filepath = import_path9.default.join(__dirname, "../../", thumbUrl, req.matches[1]);
  if (import_fs10.default.existsSync(filepath)) {
    import_fs10.default.createReadStream(filepath).pipe(res);
  } else {
    console.warn(req.parsedUrl.pathname, "attempted on nonexistent asset.");
    res.status(404).end();
  }
});
group2.route("GET", /\/go\/character_creator\/(\w+)(\/\w+)?(\/.+)?$/, (req, res) => {
  var _a;
  let [, theme, mode, id] = req.matches;
  let redirect, external = "";
  if (((_a = req.headers.referer) == null ? void 0 : _a.indexOf("external=true")) != -1) {
    external = "&external=true";
  }
  switch (mode) {
    case "/copy": {
      redirect = `/cc?themeId=${theme}&original_asset_id=${id.substring(1)}${external}`;
      break;
    }
    default: {
      const type = theme == "business" ? bfTypes[req.query.type || "woman"] || "" : req.query.type || defaultTypes[theme] || "";
      redirect = `/cc?themeId=${theme}&bs=${type}${external}`;
      break;
    }
  }
  res.redirect(redirect);
});
group2.route("POST", "/goapi/saveCCCharacter/", (req, res) => {
  if (!req.body.body || !req.body.thumbdata || !req.body.themeId) {
    return res.status(400).end("Missing one or more fields.");
  }
  const body = Buffer.from(req.body.body);
  const thumb = Buffer.from(req.body.thumbdata, "base64");
  const meta = {
    type: "char",
    subtype: "0",
    title: req.body.title,
    themeId: req.body.themeId
  };
  const id = CharModel.save(body, meta);
  CharModel.saveThumb(id, thumb);
  res.end("0" + id);
});
group2.route("POST", "/goapi/saveCCThumbs/", (req, res) => {
  const id = req.body.assetId;
  if (typeof id == "undefined" || !req.body.thumbdata) {
    return res.status(400).end("1");
  }
  const thumb = Buffer.from(req.body.thumbdata, "base64");
  if (CharModel.exists(id)) {
    CharModel.saveThumb(id, thumb);
    res.end("0" + id);
  } else {
    res.end("1");
  }
});
group2.route("*", "/api/char/upload", (req, res) => {
  const file = req.files.import;
  if (!file) {
    return res.status(400).json({ msg: "No file" });
  } else if (file.mimetype !== "text/xml") {
    return res.status(400).json({ msg: "Character is not an XML" });
  }
  const origName = file.originalFilename;
  const path10 = file.filepath, buffer = import_fs10.default.readFileSync(path10);
  const meta = {
    type: "char",
    subtype: "0",
    title: origName || "Untitled",
    themeId: CharModel.getThemeId(buffer)
  };
  try {
    CharModel.save(buffer, meta);
    import_fs10.default.unlinkSync(path10);
    const url2 = `/cc_browser?themeId=${meta.themeId}`;
    res.redirect(url2);
  } catch (e) {
    console.error("Error uploading character:", e);
    res.status(500).end();
  }
});
var char_default = group2;

// src/main/server/routes/index.ts
var import_serve_handler = __toESM(require_src());

// src/main/server/routes/movie.ts
var import_fs11 = __toESM(require("fs"));
var import_httpz3 = __toESM(require_lib());
var import_node_zip3 = __toESM(require_node_zip());
var group3 = new import_httpz3.default.Group();
group3.route("*", /\/videomaker\/full\/(\w+)\/tutorial$/, (req, res) => {
  const theme = req.matches[1];
  res.redirect(`/go_full?tray=${theme}&tutorial=0`);
});
group3.route("GET", "/dashboard/videos", (req, res) => {
  res.redirect("/videos");
});
group3.route("*", /\/file\/movie\/thumb\/([^/]+)$/, (req, res) => {
  const id = req.matches[1];
  try {
    const readStream = MovieModel.thumb(id);
    res.setHeader("Content-Type", "image/png");
    readStream.pipe(res);
  } catch (err) {
    if (err == "404") {
      return res.status(404).end();
    }
    console.log(req.parsedUrl.pathname, "failed. Error:", err);
    res.status(500).end();
  }
});
group3.route("GET", "/api/movie/get_info", (req, res) => {
  const id = req.query.id;
  if (!id) {
    return res.status(400).json({ msg: "Movie ID missing." });
  }
  const movie = database_default.get("movies", id);
  if (movie) {
    res.json(movie.data);
  } else {
    res.status(404).json({ msg: "Movie not found." });
  }
});
group3.route("GET", "/api/movie/list", (req, res) => {
  const type = req.query.type;
  const basePath = req.query.path;
  if (!type) {
    return res.status(400).json({ msg: "Expected type parameter" });
  }
  let movies;
  switch (type) {
    case "starter":
      movies = database_default.select("assets", { type: "movie" });
      return res.json({ movies });
    case "movie":
    default:
      movies = database_default.select("movies");
  }
  movies = movies.filter((m) => {
    return basePath ? m.parent_id == basePath : !m.parent_id;
  });
  const folders = database_default.select("movie_folders", {
    parent_id: basePath ? basePath : "/"
  });
  let folderPath = [];
  if (basePath) {
    let rootFound = false;
    let currentId = basePath;
    while (!rootFound) {
      const dbRes = database_default.get("movie_folders", currentId);
      if (!dbRes) {
        if (currentId == basePath) {
          return res.status(404).json({ msg: "Path does not exist" });
        }
        res.log(`Parent folder with id "${currentId}" not found, returning with empty folder_path...`);
        folderPath = [];
        break;
      }
      const folder = dbRes.data;
      currentId = folder.parent_id;
      if (currentId == "/") {
        rootFound = true;
        currentId = null;
      }
      folderPath.unshift({
        id: folder.id,
        title: folder.title
      });
    }
  }
  res.json({ folder_path: folderPath, folders, movies });
});
group3.route("GET", "/api/movie/rename_folder", (req, res) => {
  const { new: newName, path: path10 } = req.query;
  if (!newName) {
    return res.status(400).json({ msg: "Expected newName parameter" });
  }
  if (!path10) {
    return res.status(400).json({ msg: "Expected path parameter" });
  }
  try {
    MovieModel.renameFolder(path10, newName);
    res.json({ status: "ok" });
  } catch (e) {
    if (e == "404") {
      return res.status(404).json({ status: "error" });
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
  }
});
group3.route("POST", "/api/movie/move_selection", (req, res) => {
  const movies = req.body.movies;
  const movieFolders = req.body.movie_folders;
  const newParentId = req.body.new_parent_id;
  if (!movies && !movieFolders || !newParentId) {
    return res.status(400).json({ msg: "Required parameter is missing" });
  }
  try {
    MovieModel.moveToFolder({
      movieIds: movies || [],
      movieFolderIds: movieFolders || []
    }, newParentId);
    res.json({ status: "ok" });
  } catch (e) {
    switch (e) {
      case "t-404":
        return res.status(404).json({ status: "Specified target folder does not exist" });
      case "m-404":
        return res.status(404).json({ status: "A specified movie does not exist" });
      case "f-404":
        return res.status(404).json({ status: "A specified folder does not exist" });
      default: {
        console.error(req.parsedUrl.pathname, "failed. Error:", e);
        res.status(500).json({ status: "error" });
      }
    }
  }
});
group3.route("GET", "/api/movie/delete_folder", (req, res) => {
  const { path: path10 } = req.query;
  if (!path10) {
    return res.status(400).json({ msg: "Expected path parameter" });
  }
  try {
    MovieModel.deleteFolder(path10);
    res.json({ status: "ok" });
  } catch (e) {
    if (e == "404") {
      return res.status(404).json({ status: "error" });
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).json({ status: "error" });
  }
});
group3.route("POST", "/api/movie/delete", async (req, res) => {
  const idField = req.body.id;
  if (typeof idField == "undefined") {
    return res.status(400).json({ msg: "Missing required parameters" });
  }
  const ids = idField.split(",");
  for (const id of ids) {
    try {
      await MovieModel.delete(id);
      res.log("Deleted movie #" + id);
    } catch (err) {
      if (err == "404") {
        res.log(`Failed to delete movie #${id} -- Movie does not exist`);
        res.log(`Skipping movie #${id}...`);
      }
      res.log(`Failed to delete movie #${id} -- ${err}`);
      const remaining = ids.slice(id.indexOf(id));
      res.log("Stopping movie deletion! Remaining: " + JSON.stringify(remaining));
      return res.status(500).json({ msg: "Internal server error" });
    }
  }
  res.end();
});
group3.route("POST", "/api/movie/upload", (req, res) => {
  const file = req.files.import;
  const isStarter = req.body.is_starter;
  if (typeof file == "undefined") {
    return res.status(400).json({ msg: "No file." });
  }
  const path10 = file.filepath, buffer = import_fs11.default.readFileSync(path10);
  if (file.mimetype !== "application/x-zip-compressed" && file.mimetype !== "application/zip" && !buffer.subarray(0, 4).equals(
    Buffer.from([80, 75, 3, 4])
  )) {
    return res.status(400).json({ msg: "Movie is not a zip." });
  }
  MovieModel.upload(buffer, isStarter).then((id) => {
    import_fs11.default.unlinkSync(path10);
    res.json({ id });
  }).catch((err) => {
    console.error("Controllers.movie#upload error:", err);
    res.status(500).json({ msg: null });
  });
});
group3.route(
  "*",
  /^\/file\/movie\/file\/([^/]+)|\/goapi\/getMovie\/$/,
  async (req, res) => {
    const isPost = req.method == "POST";
    const idField = isPost ? req.query.movieId : req.matches[1];
    if (typeof idField == "undefined") {
      return res.status(400).end("ID not specified");
    }
    const ids = idField.split(",");
    let zip = import_node_zip3.default.create();
    let zipBuf;
    for (const id of ids) {
      try {
        const zipped = await MovieModel.packMovie(id);
        if (ids.length == 1) {
          zipBuf = zipped;
          break;
        }
        fileUtil_default.addToZip(zip, id + ".zip", zipped);
      } catch (err) {
        if (err == "404") {
          return res.status(404).end("movie no existing !!");
        }
        res.log("Error packing movie #" + JSON.stringify(ids) + ": " + err);
        res.status(500).end("Internal server error");
      }
    }
    zipBuf = zipBuf || await zip.zip();
    if (isPost) {
      zipBuf = Buffer.concat([Buffer.alloc(1, 0), zipBuf]);
    }
    res.setHeader("Content-Type", "application/zip");
    res.end(zipBuf);
  }
);
group3.route("POST", ["/goapi/saveMovie/", "/goapi/saveTemplate/"], (req, res) => {
  const zipField = req.body.body_zip;
  if (typeof zipField == "undefined") {
    return res.status(400).end("Expected body_zip field");
  }
  const movieId = req.body.movieId;
  const thumbField = req.body.thumbnail_large;
  const trigAutosave = req.body.is_triggered_by_autosave;
  if (!thumbField) {
    if (trigAutosave && !movieId) {
      return res.end("0");
    }
    if (!trigAutosave) {
      return res.status(400).end("No is_triggered_by_autosave, expected thumbnail_large field");
    }
  }
  const body = Buffer.from(zipField, "base64");
  let thumb;
  if (thumbField) {
    thumb = Buffer.from(thumbField, "base64");
  }
  if (!body.subarray(0, 4).equals(
    Buffer.from([80, 75, 3, 4])
  )) {
    return res.status(400).end("body_zip is not a zip");
  }
  res.log(`Saving movie #${movieId || "<new movie>"}...`);
  const xmlStream = import_node_zip3.default.unzip(body)["movie.xml"].toReadStream();
  let buffers = [];
  xmlStream.on("data", (c) => buffers.push(c));
  xmlStream.on("end", async () => {
    const movieXml = Buffer.concat(buffers);
    const saveAsStarter = req.parsedUrl.pathname == "/goapi/saveTemplate/";
    try {
      const id = await MovieModel.save(movieXml, thumb, movieId, saveAsStarter);
      res.log("Successfully saved movie #" + id);
      res.end("0" + id);
    } catch (err) {
      if (err == "404") {
        return res.status(404).end("Specified movie does not exist");
      }
      res.log("Error saving movie: " + err);
      res.status(500).end("Internal server error");
    }
  });
});
var movie_default = group3;

// src/main/server/routes/settings.ts
var import_httpz4 = __toESM(require_lib());
var import_https = __toESM(require("https"));
var group4 = new import_httpz4.default.Group();
group4.route("GET", "/api/settings/list", (req, res) => {
  res.log("Retrieving settings...");
  res.json(settings_default.getAllSettings());
  res.log("Success!");
});
group4.route("POST", "/api/settings/update", (req, res) => {
  const name = req.body.setting;
  if (!name) {
    return res.status(400).json({ msg: "Expected parameter 'setting' on the request body." });
  }
  if (!req.body.value) {
    return res.status(400).json({ msg: "Expected parameter 'value' on the request body." });
  }
  const value = req.body.value == "true" ? true : req.body.value == "false" ? false : req.body.value;
  if (typeof settings_default[name] == "undefined" || name == "getAllSettings") {
    console.warn(`r.settings: Attempted #update on invalid setting '${name}'.`);
    return res.status(400).json({ msg: `Expected parameter 'value' for setting '${name}' to have type '${typeof settings_default[name]}'.` });
  }
  if (typeof settings_default[name] != typeof value) {
    console.warn(`r.settings: Attempted #update on setting '${name}' with type '${typeof value}'. Expected '${typeof settings_default[name]}'.`);
    return res.status(400).json({ msg: `Expected parameter 'value' for setting '${name}' to have type '${typeof settings_default[name]}'.` });
  }
  settings_default[name] = value;
  res.end();
});
group4.route("GET", "/api/settings/get_updates", (req, res) => {
  const handleError = (err) => {
    console.log("Error checking for updates:", err);
    return res.status(500).end();
  };
  import_https.default.get(
    {
      host: "api.github.com",
      path: "/repos/Wrapper-Offline/Wrapper-Offline/tags",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/109.0"
      }
    },
    (res2) => {
      let buffers = [];
      res2.on("data", (c) => buffers.push(c));
      res2.on("end", () => {
        const buffer = Buffer.concat(buffers);
        let json;
        try {
          json = JSON.parse(buffer.toString());
        } catch (err) {
          console.log("Error parsing JSON while checking for updates:", err);
          console.log("Response:", buffer.toString());
          return res.status(400).end();
        }
        const latest = json[0].name;
        if (+latest.substring(1).replace(/\./, "") > +"2.1.0".replace(/\./, "")) {
          res.json({ updates_available: true, tag_name: latest });
        } else {
          res.json({ updates_available: false });
        }
      });
      res2.on("error", handleError);
    }
  ).on("error", handleError);
});
var settings_default2 = group4;

// src/main/server/routes/theme.ts
var import_fs12 = __toESM(require("fs"));
var import_http = __toESM(require("http"));
var import_httpz5 = __toESM(require_lib());
var import_path10 = require("path");
var STATIC_SERVER_HOST = "http://127.0.0.1";
var STATIC_SERVER_PORT = "4664";
var STORE_URL = "/store/3a981f5cb2739137";
var THEME_FOLDER = directories_default.store;
var group5 = new import_httpz5.default.Group();
function parseThemeList() {
  const { truncatedThemeList } = settings_default;
  const xmlPath = (0, import_path10.join)(
    THEME_FOLDER,
    truncatedThemeList ? "themelist.xml" : "themelist-allthemes.xml"
  );
  const listXml = import_fs12.default.readFileSync(xmlPath).toString();
  const themeNodes = listXml.split("<theme").slice(1, -1);
  let themes = [];
  for (let node of themeNodes) {
    node = node.trim().slice(0, -2);
    let theme = {};
    for (const regEx of node.matchAll(/(\S+)="(.+?)"/g)) {
      theme[regEx[1]] = regEx[2].replace("&amp;", "&");
    }
    themes.push(theme);
  }
  return themes;
}
group5.route("GET", "/api/theme/list", (req, res) => {
  const themeList = parseThemeList();
  res.json(themeList);
});
group5.route("POST", "/goapi/getThemeList/", async (req, res) => {
  const truncated = settings_default.truncatedThemeList;
  const filepath = truncated ? "themelist.xml" : "themelist-allthemes.xml";
  const xmlPath = (0, import_path10.join)(THEME_FOLDER, filepath);
  const zip = await fileUtil_default.zippy(xmlPath, "themelist.xml");
  res.setHeader("Content-Type", "application/zip");
  res.end(zip);
});
group5.route("POST", "/goapi/getTheme/", async (req, res) => {
  const id = req.body.themeId;
  if (!id) {
    return res.status(400).json({ msg: "Expected parameter 'themeId' on the request body." });
  }
  const host = `${STATIC_SERVER_HOST}:${STATIC_SERVER_PORT}`;
  const path10 = `${STORE_URL}/${id}/${id}.zip`;
  import_http.default.get(host + path10, (staticRes) => {
    staticRes.pipe(res);
  });
});
var theme_default = group5;

// src/main/server/routes/tts.ts
var import_fs13 = __toESM(require("fs"));
var import_httpz6 = __toESM(require_lib());
var import_tempfile2 = __toESM(require_tempfile());
var import_mp3_duration2 = __toESM(require_mp3_duration());

// src/main/server/models/tts.ts
var import_https2 = __toESM(require("https"));
var import_events = require("events");

// src/main/server/data/voices.json
var voices_default = {
  voices: {
    ava: {
      country: "US",
      language: "en",
      gender: "F",
      source: "nuance",
      arg: "Ava-ml",
      desc: "Ava"
    },
    evan: {
      country: "US",
      language: "en",
      gender: "M",
      source: "nuance",
      arg: "Evan",
      desc: "Evan"
    },
    joelle: {
      country: "US",
      language: "en",
      gender: "F",
      source: "nuance",
      arg: "Joelle",
      desc: "Joelle"
    },
    nathan2: {
      country: "US",
      language: "en",
      gender: "M",
      source: "nuance",
      arg: "Nathan",
      desc: "Nathan (Nuance)"
    },
    noelle: {
      country: "US",
      language: "en",
      gender: "F",
      source: "nuance",
      arg: "Noelle",
      desc: "Noelle"
    },
    zoe: {
      country: "US",
      language: "en",
      gender: "F",
      source: "nuance",
      arg: "Zoe-ml",
      desc: "Zoe"
    },
    allison_cepstral: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Allison",
      desc: "Allison (Cepstral)"
    },
    amy_cepstral: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Amy",
      desc: "Amy (Cepstral)"
    },
    belle: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Belle",
      desc: "Belle"
    },
    callie: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Callie",
      desc: "Callie"
    },
    charlie_cepstral: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Charlie",
      desc: "Charlie (Cepstral)"
    },
    dallas: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Dallas",
      desc: "Dallas"
    },
    damien: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Damien",
      desc: "Damien"
    },
    david: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "David",
      desc: "David"
    },
    diane: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Diane",
      desc: "Diane"
    },
    duchess: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Duchess",
      desc: "Duchess"
    },
    duncan: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Duncan",
      desc: "Duncan"
    },
    emily: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Emily",
      desc: "Emily"
    },
    linda: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Linda",
      desc: "Linda"
    },
    robin: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Robin",
      desc: "Robin"
    },
    shouty: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Shouty",
      desc: "Shouty"
    },
    walter_white: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Walter",
      desc: "Walter"
    },
    william2: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "William",
      desc: "William (Cepstral)"
    },
    whispery: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Whispery",
      desc: "Whispery"
    },
    lawrence: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cepstral",
      arg: "Lawrence",
      desc: "Lawrence"
    },
    millie: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cepstral",
      arg: "Millie",
      desc: "Millie"
    },
    vittoria: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "cepstral",
      arg: "Vittoria",
      desc: "Vittoria"
    },
    katrin_cepstral: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "cepstral",
      arg: "Katrin",
      desc: "Katrin (Cepstral)"
    },
    matthias: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "cepstral",
      arg: "Matthias",
      desc: "Matthias"
    },
    isabelle: {
      country: "CA",
      language: "fr",
      gender: "F",
      source: "cepstral",
      arg: "Isabelle",
      desc: "Isabelle"
    },
    "jean-pierre": {
      country: "CA",
      language: "fr",
      gender: "M",
      source: "cepstral",
      arg: "Jean-Pierre",
      desc: "Jean-Pierre"
    },
    alejandra: {
      country: "MX",
      language: "es",
      gender: "F",
      source: "cepstral",
      arg: "Alejandra",
      desc: "Alejandra"
    },
    miguel_cepstral: {
      country: "MX",
      language: "es",
      gender: "M",
      source: "cepstral",
      arg: "Miguel",
      desc: "Miguel (Cepstral)"
    },
    laila: {
      country: "SA",
      language: "ar",
      gender: "F",
      arg: [2, 27, 2],
      source: "vocalware",
      desc: "Laila"
    },
    tarik: {
      country: "SA",
      language: "ar",
      gender: "M",
      arg: [2, 27, 1],
      source: "vocalware",
      desc: "Tarik"
    },
    maged: {
      country: "SA",
      language: "ar",
      gender: "M",
      arg: [4, 27, 1],
      source: "vocalware",
      desc: "Maged"
    },
    empar: {
      country: "ES",
      language: "va",
      gender: "F",
      arg: [2, 5, 3],
      source: "vocalware",
      desc: "Empar"
    },
    jordi: {
      country: "ES",
      language: "ca",
      gender: "M",
      arg: [2, 5, 2],
      source: "vocalware",
      desc: "Jordi"
    },
    montserrat: {
      country: "ES",
      language: "ca",
      gender: "F",
      arg: [2, 5, 1],
      source: "vocalware",
      desc: "Montserrat"
    },
    rosa: {
      country: "MX",
      language: "es",
      gender: "F",
      arg: [1, 2, 1],
      source: "vocalware",
      desc: "Rosa (AT&T)"
    },
    alberto: {
      country: "MX",
      language: "es",
      gender: "M",
      arg: [1, 2, 2],
      source: "vocalware",
      desc: "Alberto"
    },
    linlin: {
      country: "CN",
      language: "zh",
      gender: "F",
      arg: [2, 10, 1],
      source: "vocalware",
      desc: "Linlin"
    },
    lisheng: {
      country: "CN",
      language: "zh",
      gender: "F",
      arg: [2, 10, 2],
      source: "vocalware",
      desc: "Lisheng"
    },
    frida: {
      country: "DK",
      language: "da",
      gender: "F",
      arg: [2, 19, 1],
      source: "vocalware",
      desc: "Frida"
    },
    magnus: {
      country: "DK",
      language: "da",
      gender: "M",
      arg: [2, 19, 2],
      source: "vocalware",
      desc: "Magnus"
    },
    saskia: {
      country: "NL",
      language: "nl",
      gender: "F",
      arg: [2, 11, 2],
      source: "vocalware",
      desc: "Saskia"
    },
    willem: {
      country: "NL",
      language: "nl",
      gender: "M",
      arg: [2, 11, 1],
      source: "vocalware",
      desc: "Willem"
    },
    klara: {
      country: "DE",
      language: "de",
      gender: "F",
      arg: [1, 3, 1],
      source: "vocalware",
      desc: "Klara"
    },
    reiner: {
      country: "DE",
      language: "de",
      gender: "M",
      arg: [1, 3, 2],
      source: "vocalware",
      desc: "Reiner"
    },
    alan: {
      country: "AU",
      language: "en",
      gender: "M",
      arg: [2, 1, 9],
      source: "vocalware",
      desc: "Alan"
    },
    allison: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [2, 1, 7],
      source: "vocalware",
      desc: "Allison (Oddcast)"
    },
    catherine: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [2, 1, 6],
      source: "vocalware",
      desc: "Catherine"
    },
    dave: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [2, 1, 2],
      source: "vocalware",
      desc: "Dave"
    },
    elizabeth: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [2, 1, 4],
      source: "vocalware",
      desc: "Elizabeth"
    },
    grace: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [2, 1, 10],
      source: "vocalware",
      desc: "Grace"
    },
    simon: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: [2, 1, 5],
      source: "vocalware",
      desc: "Simon"
    },
    steven: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [2, 1, 8],
      source: "vocalware",
      desc: "Steven (OddCast)"
    },
    kenneth: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [2, 1, 3],
      source: "vocalware",
      desc: "Kenneth"
    },
    susan1: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [2, 1, 1],
      source: "vocalware",
      desc: "Susan"
    },
    veena: {
      country: "IN",
      language: "en",
      gender: "F",
      arg: [2, 1, 11],
      source: "vocalware",
      desc: "Veena"
    },
    crystal: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [1, 1, 1],
      source: "vocalware",
      desc: "Crystal"
    },
    mike: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [1, 1, 2],
      source: "vocalware",
      desc: "Mike"
    },
    claire1: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [1, 1, 3],
      source: "vocalware",
      desc: "Claire (Vocalware)"
    },
    rich: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [1, 1, 4],
      source: "vocalware",
      desc: "Rich"
    },
    audrey: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [1, 1, 5],
      source: "vocalware",
      desc: "Audrey"
    },
    charles: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: [1, 1, 6],
      source: "vocalware",
      desc: "Charles"
    },
    daniel: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: [4, 1, 5],
      source: "vocalware",
      desc: "Daniel (British)"
    },
    fiona: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [4, 1, 12],
      source: "vocalware",
      desc: "Fiona"
    },
    jackson: {
      country: "AU",
      language: "en",
      gender: "M",
      arg: [7, 1, 4],
      source: "vocalware",
      desc: "Jackson"
    },
    jill: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [4, 1, 2],
      source: "vocalware",
      desc: "Jill"
    },
    karen: {
      country: "AU",
      language: "en",
      gender: "F",
      arg: [4, 1, 4],
      source: "vocalware",
      desc: "Karen (Oddcast)"
    },
    lee: {
      country: "AU",
      language: "en",
      gender: "M",
      arg: [4, 1, 10],
      source: "vocalware",
      desc: "Lee"
    },
    matilda: {
      country: "AU",
      language: "en",
      gender: "F",
      arg: [7, 1, 3],
      source: "vocalware",
      desc: "Matilda"
    },
    moira: {
      country: "IE",
      language: "en",
      gender: "F",
      arg: [4, 1, 8],
      source: "vocalware",
      desc: "Moira"
    },
    oliver: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: [7, 1, 2],
      source: "vocalware",
      desc: "Oliver (Oddcast)"
    },
    olivia: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [7, 1, 1],
      source: "vocalware",
      desc: "Olivia (Oddcast)"
    },
    samantha1: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [4, 1, 11],
      source: "vocalware",
      desc: "Samantha (Oddcast)"
    },
    sangeeta: {
      country: "IN",
      language: "en",
      gender: "F",
      arg: [4, 1, 9],
      source: "vocalware",
      desc: "Sangeeta"
    },
    serena: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [4, 1, 7],
      source: "vocalware",
      desc: "Serena"
    },
    tessa: {
      country: "ZA",
      language: "en",
      gender: "F",
      arg: [4, 1, 13],
      source: "vocalware",
      desc: "Tessa"
    },
    tom: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [4, 1, 3],
      source: "vocalware",
      desc: "Tom"
    },
    ludoviko: {
      country: "EO",
      language: "eo",
      gender: "M",
      arg: [2, 31, 1],
      source: "vocalware",
      desc: "Ludoviko"
    },
    marko: {
      country: "FI",
      language: "fi",
      gender: "M",
      arg: [2, 23, 2],
      source: "vocalware",
      desc: "Marko"
    },
    milla: {
      country: "FI",
      language: "fi",
      gender: "F",
      arg: [2, 23, 1],
      source: "vocalware",
      desc: "Milla"
    },
    bernard: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: [2, 4, 2],
      source: "vocalware",
      desc: "Bernard"
    },
    juliette: {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: [1, 4, 1],
      source: "vocalware",
      desc: "Juliette"
    },
    alain: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: [1, 4, 2],
      source: "vocalware",
      desc: "Alain"
    },
    pierre: {
      country: "CA",
      language: "fr",
      gender: "M",
      arg: [1, 4, 3],
      source: "vocalware",
      desc: "Pierre"
    },
    charlotte: {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: [2, 4, 5],
      source: "vocalware",
      desc: "Charlotte"
    },
    florence2: {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: [2, 4, 4],
      source: "vocalware",
      desc: "Florence (Vocalware)"
    },
    jolie: {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: [2, 4, 3],
      source: "vocalware",
      desc: "Jolie"
    },
    olivier: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: [2, 4, 6],
      source: "vocalware",
      desc: "Olivier"
    },
    carmela: {
      country: "ES",
      language: "gl",
      gender: "F",
      arg: [2, 15, 1],
      source: "vocalware",
      desc: "Carmela"
    },
    katrin1: {
      country: "DE",
      language: "de",
      gender: "F",
      arg: [2, 3, 3],
      source: "vocalware",
      desc: "Katrin (Vocalware)"
    },
    stefan: {
      country: "DE",
      language: "de",
      gender: "M",
      arg: [2, 3, 2],
      source: "vocalware",
      desc: "Stefan"
    },
    afroditi: {
      country: "EL",
      language: "el",
      gender: "F",
      arg: [2, 8, 1],
      source: "vocalware",
      desc: "Afroditi"
    },
    nikos: {
      country: "EL",
      language: "el",
      gender: "M",
      arg: [2, 8, 3],
      source: "vocalware",
      desc: "Nikos"
    },
    federica: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: [2, 7, 10],
      source: "vocalware",
      desc: "Federica"
    },
    giulia: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: [2, 7, 9],
      source: "vocalware",
      desc: "Giulia"
    },
    luca: {
      country: "IT",
      language: "it",
      gender: "M",
      arg: [2, 7, 5],
      source: "vocalware",
      desc: "Luca"
    },
    marcello: {
      country: "IT",
      language: "it",
      gender: "M",
      arg: [2, 7, 6],
      source: "vocalware",
      desc: "Marcello"
    },
    matteo: {
      country: "IT",
      language: "it",
      gender: "M",
      arg: [2, 7, 8],
      source: "vocalware",
      desc: "Matteo"
    },
    paola: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: [2, 7, 1],
      source: "vocalware",
      desc: "Paola"
    },
    raffaele: {
      country: "IT",
      language: "it",
      gender: "M",
      arg: [2, 7, 7],
      source: "vocalware",
      desc: "Raffaele"
    },
    silvana: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: [2, 7, 2],
      source: "vocalware",
      desc: "Silvana"
    },
    valentina: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: [2, 7, 3],
      source: "vocalware",
      desc: "Valentina"
    },
    henrik: {
      country: "NO",
      language: "no",
      gender: "M",
      arg: [2, 20, 2],
      source: "vocalware",
      desc: "Henrik"
    },
    vilde: {
      country: "NO",
      language: "no",
      gender: "F",
      arg: [2, 20, 1],
      source: "vocalware",
      desc: "Vilde"
    },
    krzysztof: {
      country: "PL",
      language: "pl",
      gender: "M",
      arg: [2, 14, 2],
      source: "vocalware",
      desc: "Krzysztof"
    },
    zosia: {
      country: "PL",
      language: "pl",
      gender: "F",
      arg: [2, 14, 1],
      source: "vocalware",
      desc: "Zosia"
    },
    amalia: {
      country: "PT",
      language: "pt",
      gender: "F",
      arg: [2, 6, 2],
      source: "vocalware",
      desc: "Amalia"
    },
    eusebio: {
      country: "PT",
      language: "pt",
      gender: "M",
      arg: [2, 6, 3],
      source: "vocalware",
      desc: "Eusebio"
    },
    ioana: {
      country: "RO",
      language: "ro",
      gender: "F",
      arg: [2, 30, 1],
      source: "vocalware",
      desc: "Ioana"
    },
    dmitri: {
      country: "RU",
      language: "ru",
      gender: "M",
      arg: [2, 21, 2],
      source: "vocalware",
      desc: "Dmitri"
    },
    olga: {
      country: "RU",
      language: "ru",
      gender: "F",
      arg: [2, 21, 1],
      source: "vocalware",
      desc: "Olga"
    },
    carlos: {
      country: "US",
      language: "es",
      gender: "M",
      arg: [2, 2, 7],
      source: "vocalware",
      desc: "Carlos"
    },
    carmen1: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: [2, 2, 1],
      source: "vocalware",
      desc: "Carmen (Vocalware)"
    },
    diego: {
      country: "AR",
      language: "es",
      gender: "M",
      arg: [2, 2, 4],
      source: "vocalware",
      desc: "Diego"
    },
    esperanza: {
      country: "MX",
      language: "es",
      gender: "F",
      arg: [2, 2, 5],
      source: "vocalware",
      desc: "Esperanza"
    },
    francisca: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: [2, 2, 3],
      source: "vocalware",
      desc: "Francisca"
    },
    jorge: {
      country: "ES",
      language: "es",
      gender: "M",
      arg: [2, 2, 6],
      source: "vocalware",
      desc: "Jorge"
    },
    juan: {
      country: "ES",
      language: "es",
      gender: "M",
      arg: [2, 2, 2],
      source: "vocalware",
      desc: "Juan"
    },
    leonor: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: [2, 2, 9],
      source: "vocalware",
      desc: "Leonor"
    },
    soledad: {
      country: "US",
      language: "es",
      gender: "F",
      arg: [2, 2, 8],
      source: "vocalware",
      desc: "Soledad"
    },
    ximena: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: [2, 2, 10],
      source: "vocalware",
      desc: "Ximena"
    },
    annika: {
      country: "SE",
      language: "sv",
      gender: "F",
      arg: [2, 9, 1],
      source: "vocalware",
      desc: "Annika"
    },
    sven: {
      country: "SE",
      language: "sv",
      gender: "M",
      arg: [2, 9, 2],
      source: "vocalware",
      desc: "Sven"
    },
    kerem: {
      country: "TR",
      language: "tr",
      gender: "M",
      arg: [2, 16, 1],
      source: "vocalware",
      desc: "Kerem"
    },
    selin: {
      country: "TR",
      language: "tr",
      gender: "F",
      arg: [2, 16, 3],
      source: "vocalware",
      desc: "Selin"
    },
    zeynep: {
      country: "TR",
      language: "tr",
      gender: "F",
      arg: [2, 16, 2],
      source: "vocalware",
      desc: "Zeynep"
    },
    hui: {
      country: "CN",
      language: "zh",
      gender: "F",
      arg: [3, 10, 3],
      source: "vocalware",
      desc: "Hui"
    },
    kaho: {
      country: "CN",
      language: "zh",
      gender: "M",
      arg: [3, 10, 6],
      source: "vocalware",
      desc: "Kaho"
    },
    kayan: {
      country: "CN",
      language: "zh",
      gender: "F",
      arg: [3, 10, 7],
      source: "vocalware",
      desc: "Kayan"
    },
    kiang: {
      country: "CN",
      language: "zh",
      gender: "M",
      arg: [3, 10, 5],
      source: "vocalware",
      desc: "Kiang"
    },
    liang: {
      country: "CN",
      language: "zh",
      gender: "M",
      arg: [3, 10, 4],
      source: "vocalware",
      desc: "Liang"
    },
    yafang: {
      country: "TW",
      language: "zh",
      gender: "F",
      arg: [3, 10, 8],
      source: "vocalware",
      desc: "Yafang"
    },
    brenda: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [7, 1, 7],
      source: "vocalware",
      desc: "Brenda"
    },
    lakshmi: {
      country: "IN",
      language: "en",
      gender: "F",
      arg: [7, 1, 5],
      source: "vocalware",
      desc: "Lakshmi"
    },
    prashant: {
      country: "IN",
      language: "en",
      gender: "M",
      arg: [7, 1, 6],
      source: "vocalware",
      desc: "Prashant"
    },
    ashley: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [3, 1, 6],
      source: "vocalware",
      desc: "Ashley"
    },
    beth: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [3, 1, 8],
      source: "vocalware",
      desc: "Beth"
    },
    bridget: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: [3, 1, 4],
      source: "vocalware",
      desc: "Bridget"
    },
    hugh: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: [3, 1, 5],
      source: "vocalware",
      desc: "Hugh"
    },
    james: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [3, 1, 7],
      source: "vocalware",
      desc: "James"
    },
    julie: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [3, 1, 3],
      source: "vocalware",
      desc: "Julie (Vocalware)"
    },
    julieold: {
      country: "US",
      language: "en",
      gender: "F",
      source: "svox2",
      arg: "usenglishfemale",
      desc: "Julie (iSpeech)"
    },
    kate: {
      country: "US",
      language: "en",
      gender: "F",
      arg: [3, 1, 1],
      source: "vocalware",
      desc: "Kate (Oddcast)"
    },
    paul: {
      country: "US",
      language: "en",
      gender: "M",
      arg: [3, 1, 2],
      source: "vocalware",
      desc: "Paul (Vocalware)"
    },
    paulold: {
      country: "US",
      language: "en",
      gender: "M",
      source: "svox2",
      arg: "usenglishmale",
      desc: "Paul (iSpeech)"
    },
    chloe1: {
      country: "CA",
      language: "fr",
      gender: "F",
      arg: [3, 4, 1],
      source: "vocalware",
      desc: "Chloe (Vocalware)"
    },
    leo: {
      country: "CA",
      language: "fr",
      gender: "M",
      arg: [3, 4, 2],
      source: "vocalware",
      desc: "Leo"
    },
    louis: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: [3, 4, 4],
      source: "vocalware",
      desc: "Louis"
    },
    roxane: {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: [3, 4, 3],
      source: "vocalware",
      desc: "Roxane"
    },
    lena: {
      country: "DE",
      language: "de",
      gender: "F",
      arg: [3, 3, 1],
      source: "vocalware",
      desc: "Lena"
    },
    tim: {
      country: "DE",
      language: "de",
      gender: "M",
      arg: [3, 3, 2],
      source: "vocalware",
      desc: "Tim"
    },
    elisa: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: [3, 7, 1],
      source: "vocalware",
      desc: "Elisa"
    },
    roberto: {
      country: "IT",
      language: "it",
      gender: "M",
      arg: [3, 7, 2],
      source: "vocalware",
      desc: "Roberto"
    },
    haruka: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: [3, 12, 6],
      source: "vocalware",
      desc: "Haruka"
    },
    emi: {
      country: "JP",
      language: "ja",
      gender: "F",
      source: "watson",
      arg: "ja-JP_EmiVoice",
      desc: "Emi"
    },
    emiv3: {
      country: "JP",
      language: "ja",
      gender: "F",
      source: "watson",
      arg: "ja-JP_EmiV3Voice",
      desc: "EmiV3"
    },
    youngmi: {
      country: "KR",
      language: "ko",
      gender: "F",
      source: "watson",
      arg: "ko-KR_YoungmiVoice",
      desc: "Youngmi"
    },
    yuna: {
      country: "KR",
      language: "ko",
      gender: "F",
      source: "watson",
      arg: "ko-KR_YunaVoice",
      desc: "Yuna"
    },
    hikari: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: [3, 12, 5],
      source: "vocalware",
      desc: "Hikari"
    },
    misaki: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: [3, 12, 3],
      source: "vocalware",
      desc: "Misaki"
    },
    ryo: {
      country: "JP",
      language: "ja",
      gender: "M",
      arg: [3, 12, 7],
      source: "vocalware",
      desc: "Ryo"
    },
    sayaka: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: [3, 12, 4],
      source: "vocalware",
      desc: "Sayaka"
    },
    show: {
      country: "JP",
      language: "ja",
      gender: "M",
      arg: [3, 12, 2],
      source: "vocalware",
      desc: "Show"
    },
    takeru: {
      country: "JP",
      language: "ja",
      gender: "M",
      arg: [3, 12, 8],
      source: "vocalware",
      desc: "Takeru"
    },
    dayoung: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 7],
      source: "vocalware",
      desc: "Dayoung"
    },
    hyeryun: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 4],
      source: "vocalware",
      desc: "Hyeryun"
    },
    hyuna: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 8],
      source: "vocalware",
      desc: "Hyuna"
    },
    jihun: {
      country: "KR",
      language: "ko",
      gender: "M",
      arg: [3, 13, 10],
      source: "vocalware",
      desc: "Jihun"
    },
    jimin: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 5],
      source: "vocalware",
      desc: "Jimin"
    },
    junwoo: {
      country: "KR",
      language: "ko",
      gender: "M",
      arg: [3, 13, 2],
      source: "vocalware",
      desc: "Junwoo"
    },
    sena: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 6],
      source: "vocalware",
      desc: "Sena"
    },
    yumi: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 1],
      source: "vocalware",
      desc: "Yumi"
    },
    yura: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: [3, 13, 9],
      source: "vocalware",
      desc: "Yura"
    },
    helena: {
      country: "BR",
      language: "pt",
      gender: "F",
      arg: [3, 6, 1],
      source: "vocalware",
      desc: "Helena"
    },
    rafael: {
      country: "BR",
      language: "pt",
      gender: "M",
      arg: [3, 6, 2],
      source: "vocalware",
      desc: "Rafael"
    },
    francisco: {
      country: "MX",
      language: "es",
      gender: "M",
      arg: [3, 2, 2],
      source: "vocalware",
      desc: "Francisco"
    },
    gloria: {
      country: "MX",
      language: "es",
      gender: "F",
      arg: [3, 2, 3],
      source: "vocalware",
      desc: "Gloria"
    },
    lola: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: [3, 2, 4],
      source: "vocalware",
      desc: "Lola"
    },
    manuel: {
      country: "ES",
      language: "es",
      gender: "M",
      arg: [3, 2, 5],
      source: "vocalware",
      desc: "Manuel"
    },
    violeta: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: [3, 2, 1],
      source: "vocalware",
      desc: "Violeta"
    },
    sarawut: {
      country: "TH",
      language: "th",
      gender: "M",
      arg: [3, 26, 1],
      source: "vocalware",
      desc: "Sarawut"
    },
    somsi: {
      country: "TH",
      language: "th",
      gender: "F",
      arg: [3, 26, 2],
      source: "vocalware",
      desc: "Somsi"
    },
    eric: {
      country: "US",
      language: "en",
      gender: "M",
      source: "readloud",
      arg: "/english/american/3-male-voice-eric.html",
      desc: "Eric"
    },
    jennifer: {
      country: "US",
      language: "en",
      gender: "F",
      source: "readloud",
      arg: "/english/american/28-female-voice-jennifer.html",
      desc: "Jennifer"
    },
    skippy: {
      country: "US",
      language: "en",
      gender: "M",
      source: "readloud",
      arg: "/english/american/49-funny-toy-voice-skippy-the-chipmunk.html",
      desc: "Skippy"
    },
    ivy1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "readloud",
      arg: "/english/american/25-child-s-girl-voice-ivy.html",
      desc: "Ivy (Readloud)"
    },
    joey1: {
      country: "US",
      language: "en",
      gender: "M",
      source: "readloud",
      arg: "/english/american/29-male-voice-joey.html",
      desc: "Joey (Readloud)"
    },
    brian1: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "readloud",
      arg: "/english/british/1-male-voice-brian.html",
      desc: "Brian (Readloud)"
    },
    kimberly1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "readloud",
      arg: "/english/american/33-female-voice-kimberly.html",
      desc: "Kimberly (Readloud)"
    },
    kendra1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "readloud",
      arg: "/english/american/32-female-voice-kendra.html",
      desc: "Kendra (Readloud)"
    },
    amy4: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "readloud",
      arg: "/english/british/5-male-voice-amy.html",
      desc: "Amy (Readloud)"
    },
    emma2: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "readloud",
      arg: "/english/british/17-female-voice-emma.html",
      desc: "Emma (Readloud)"
    },
    justin1: {
      country: "US",
      language: "en",
      gender: "M",
      source: "readloud",
      arg: "/english/american/30-child-s-boy-voice-justin.html",
      desc: "Justin (Readloud)"
    },
    filiz2: {
      country: "TR",
      language: "tr",
      gender: "F",
      source: "readloud",
      arg: "/turkish/20-kad%C4%B1n-sesi-filiz.html",
      desc: "Filiz (Readloud)"
    },
    ada1: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "cereproc",
      arg: "Ada",
      desc: "Ada"
    },
    ada: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "cereproc",
      arg: "Ada-CereWave",
      desc: "Ada (CereWave)"
    },
    adam1: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Adam",
      desc: "Adam"
    },
    adam: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Adam-CereWave",
      desc: "Adam (CereWave)"
    },
    alex1: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "cereproc",
      arg: "Alex",
      desc: "Alex"
    },
    alex: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "cereproc",
      arg: "Alex-CereWave",
      desc: "Alex (CereWave)"
    },
    amy1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Amy",
      desc: "Amy (Cereproc)"
    },
    amy: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Amy-CereWave",
      desc: "Amy (CereWave)"
    },
    ana1: {
      country: "US",
      language: "es",
      gender: "F",
      source: "cereproc",
      arg: "Ana",
      desc: "Ana"
    },
    ana: {
      country: "US",
      language: "es",
      gender: "F",
      source: "cereproc",
      arg: "Ana-CereWave",
      desc: "Ana (CereWave)"
    },
    andrew1: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Andrew",
      desc: "Andrew"
    },
    andrew: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Andrew-CereWave",
      desc: "Andrew (CereWave)"
    },
    andy1: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Andy",
      desc: "Andy"
    },
    andy: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Andy-CereWave",
      desc: "Andy (CereWave)"
    },
    avrora1: {
      country: "RU",
      language: "ru",
      gender: "F",
      source: "cereproc",
      arg: "Avrora",
      desc: "Avrora"
    },
    avrora: {
      country: "RU",
      language: "ru",
      gender: "F",
      source: "cereproc",
      arg: "Avrora-CereWave",
      desc: "Avrora (CereWave)"
    },
    caitlin1: {
      country: "IE",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Caitlin",
      desc: "Caitlin"
    },
    caitlin: {
      country: "IE",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Caitlin-CereWave",
      desc: "Caitlin (CereWave)"
    },
    carolyn1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Carolyn",
      desc: "Carolyn"
    },
    carolyn: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Carolyn-CereWave",
      desc: "Carolyn (CereWave)"
    },
    ceitidh1: {
      country: "GB",
      language: "gd",
      gender: "F",
      source: "cereproc",
      arg: "Ceitidh",
      desc: "Ceitidh"
    },
    ceitidh: {
      country: "GB",
      language: "gd",
      gender: "F",
      source: "cereproc",
      arg: "Ceitidh-CereWave",
      desc: "Ceitidh (CereWave)"
    },
    claire: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Claire",
      desc: "Claire (Cereproc)"
    },
    daria1: {
      country: "ro",
      language: "ro",
      gender: "F",
      source: "cereproc",
      arg: "Daria",
      desc: "Daria"
    },
    daria: {
      country: "ro",
      language: "ro",
      gender: "F",
      source: "cereproc",
      arg: "Daria-CereWave",
      desc: "Daria (CereWave)"
    },
    demon: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Demon",
      desc: "Demon"
    },
    florence1: {
      country: "CA",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Florence",
      desc: "Florence (Cereproc)"
    },
    florence: {
      country: "CA",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Florence-CereWave",
      desc: "Florence (CereWave)"
    },
    gabriel: {
      country: "BR",
      language: "pt",
      gender: "M",
      source: "cereproc",
      arg: "Gabriel",
      desc: "Gabriel"
    },
    gabriel1: {
      country: "BR",
      language: "pt",
      gender: "M",
      source: "cereproc",
      arg: "Gabriel-CereWave",
      desc: "Gabriel (CereWave)"
    },
    ghost: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Ghost",
      desc: "Ghost"
    },
    giles1: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Giles",
      desc: "Giles"
    },
    giles: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Giles-CereWave",
      desc: "Giles (CereWave)"
    },
    goblin: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Goblin",
      desc: "Goblin"
    },
    gudrun1: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "cereproc",
      arg: "Gudrun",
      desc: "Gudrun"
    },
    gudrun: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "cereproc",
      arg: "Gudrun-CereWave",
      desc: "Gudrun (CereWave)"
    },
    hannah1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Hannah",
      desc: "Hannah"
    },
    hannah: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Hannah-CereWave",
      desc: "Hannah (CereWave)"
    },
    heather1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Heather",
      desc: "Heather"
    },
    heather: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Heather-CereWave",
      desc: "Heather (CereWave)"
    },
    isabella1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Isabella",
      desc: "Isabella"
    },
    isabella: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Isabella-CereWave",
      desc: "Isabella (CereWave)"
    },
    jack1: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Jack",
      desc: "Jack"
    },
    jack: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Jack-CereWave",
      desc: "Jack (CereWave)"
    },
    jess1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Jess",
      desc: "Jess"
    },
    jess: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Jess-CereWave",
      desc: "Jess (CereWave)"
    },
    jordan1: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Jordan",
      desc: "Jordan"
    },
    jordan: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Jordan-CereWave",
      desc: "Jordan (CereWave)"
    },
    katherine1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Katherine",
      desc: "Katherine"
    },
    katherine: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Katherine-CereWave",
      desc: "Katherine (CereWave)"
    },
    kirsty1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Kirsty",
      desc: "Kirsty"
    },
    kirsty: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Kirsty-CereWave",
      desc: "Kirsty (CereWave)"
    },
    laura1: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "cereproc",
      arg: "Laura",
      desc: "Laura"
    },
    laura: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "cereproc",
      arg: "Laura-CereWave",
      desc: "Laura (CereWave)"
    },
    lauren1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Lauren",
      desc: "Lauren"
    },
    lauren: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Lauren-CereWave",
      desc: "Lauren (CereWave)"
    },
    laurent1: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "cereproc",
      arg: "Laurent",
      desc: "Laurent"
    },
    laurent: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Laurent-CereWave",
      desc: "Laurent (CereWave)"
    },
    leopold1: {
      country: "AT",
      language: "de",
      gender: "M",
      source: "cereproc",
      arg: "Leopold",
      desc: "Leopold"
    },
    leopold: {
      country: "AT",
      language: "de",
      gender: "M",
      source: "cereproc",
      arg: "Leopold-CereWave",
      desc: "Leopold (CereWave)"
    },
    lucia1: {
      country: "PT",
      language: "pt",
      gender: "F",
      source: "cereproc",
      arg: "Lucia",
      desc: "Lucia (Cereproc)"
    },
    lucia: {
      country: "PT",
      language: "pt",
      gender: "F",
      source: "cereproc",
      arg: "Lucia-CereWave",
      desc: "Lucia (CereWave)"
    },
    mailin: {
      country: "CN",
      language: "zh",
      gender: "F",
      source: "cereproc",
      arg: "Mailin-CereWave",
      desc: "Mailin (CereWave)"
    },
    mairi1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Mairi",
      desc: "Mairi"
    },
    mairi: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Mairi-CereWave",
      desc: "Mairi (CereWave)"
    },
    megan1: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Megan",
      desc: "Megan"
    },
    megan: {
      country: "US",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Megan-CereWave",
      desc: "Megan (CereWave)"
    },
    nathan1: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Nathan",
      desc: "Nathan"
    },
    nathan: {
      country: "US",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Nathan-CereWave",
      desc: "Nathan (CereWave)"
    },
    nicole1: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Nicole",
      desc: "Nicole"
    },
    nicole2: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Nicole-CereWave",
      desc: "Nicole (CereWave)"
    },
    peig1: {
      country: "IE",
      language: "gl",
      gender: "F",
      source: "cereproc",
      arg: "Peig",
      desc: "Peig"
    },
    peig: {
      country: "IE",
      language: "gl",
      gender: "F",
      source: "cereproc",
      arg: "Peig-CereWave",
      desc: "Peig (CereWave)"
    },
    pixie: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Pixie",
      desc: "Pixie"
    },
    pola1: {
      country: "PL",
      language: "pl",
      gender: "F",
      source: "cereproc",
      arg: "Pola",
      desc: "Pola"
    },
    pola: {
      country: "PL",
      language: "pl",
      gender: "F",
      source: "cereproc",
      arg: "Pola-CereWave",
      desc: "Pola (CereWave)"
    },
    rita1: {
      country: "ES",
      language: "ca",
      gender: "F",
      source: "cereproc",
      arg: "Rita",
      desc: "Rita"
    },
    rita: {
      country: "ES",
      language: "ca",
      gender: "F",
      source: "cereproc",
      arg: "Rita-CereWave",
      desc: "Rita (CereWave)"
    },
    robot: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Robot",
      desc: "Robot"
    },
    sara1: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "cereproc",
      arg: "Sara",
      desc: "Sara"
    },
    sara: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "cereproc",
      arg: "Sara-CereWave",
      desc: "Sara (CereWave)"
    },
    sarah1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Sarah",
      desc: "Sarah"
    },
    sarah: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Sarah-CereWave",
      desc: "Sarah (CereWave)"
    },
    stuart1: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Stuart",
      desc: "Stuart"
    },
    stuart: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "Stuart-CereWave",
      desc: "Stuart (CereWave)"
    },
    sue1: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Sue",
      desc: "Sue"
    },
    sue: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "cereproc",
      arg: "Sue-CereWave",
      desc: "Sue (CereWave)"
    },
    suzanne1: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Suzanne",
      desc: "Suzanne"
    },
    suzanne: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "cereproc",
      arg: "Suzanne-CereWave",
      desc: "Suzanne (CereWave)"
    },
    william1: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "William",
      desc: "William (Cereproc)"
    },
    william: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "cereproc",
      arg: "William-CereWave",
      desc: "William (CereWave)"
    },
    ylva1: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "cereproc",
      arg: "Ylva",
      desc: "Ylva"
    },
    ylva: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "cereproc",
      arg: "Ylva-CereWave",
      desc: "Ylva (CereWave)"
    },
    yuki1: {
      country: "JP",
      language: "ja",
      gender: "F",
      source: "cereproc",
      arg: "Yuki",
      desc: "Yuki"
    },
    yuki: {
      country: "JP",
      language: "ja",
      gender: "F",
      source: "cereproc",
      arg: "Yuki-CereWave",
      desc: "Yuki (CereWave)"
    },
    francesca: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "watson",
      arg: "it-IT_FrancescaVoice",
      desc: "Francesca"
    },
    francescav3: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "watson",
      arg: "it-IT_FrancescaV3Voice",
      desc: "FrancescaV3"
    },
    michael2: {
      country: "US",
      language: "en",
      gender: "M",
      source: "svox",
      arg: "usenglishmale",
      desc: "Michael (SVOX)"
    },
    grace2: {
      country: "US",
      language: "en",
      gender: "F",
      source: "svox",
      arg: "usenglishfemale",
      desc: "Grace (SVOX)"
    },
    victoria: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "svox",
      arg: "ukenglishfemale",
      desc: "Victoria (SVOX)"
    },
    jalal22k: {
      country: "SA",
      language: "ar",
      gender: "M",
      source: "acapela",
      arg: "Jalal22k_HQ",
      desc: "Jalal"
    },
    leila22k: {
      country: "SA",
      language: "ar",
      gender: "F",
      source: "acapela",
      arg: "Leila22k_HQ",
      desc: "Leila"
    },
    mehdi22k: {
      country: "SA",
      language: "ar",
      gender: "M",
      source: "acapela",
      arg: "Mehdi22k_HQ",
      desc: "Mehdi"
    },
    salma22k: {
      country: "SA",
      language: "ar",
      gender: "F",
      source: "acapela",
      arg: "Salma22k_HQ",
      desc: "Salma"
    },
    laia22k: {
      country: "ES",
      language: "ca",
      gender: "F",
      source: "acapela",
      arg: "Laia22k_HQ",
      desc: "Laia"
    },
    lulu22k: {
      country: "CN",
      language: "zh",
      gender: "F",
      source: "acapela",
      arg: "Lulu22k_HQ",
      desc: "Lulu"
    },
    eliska22k: {
      country: "CZ",
      language: "cs",
      gender: "F",
      source: "acapela",
      arg: "Eliska22k_HQ",
      desc: "Eliska"
    },
    mette22k: {
      country: "DK",
      language: "da",
      gender: "F",
      source: "acapela",
      arg: "Mette22k_HQ",
      desc: "Mette"
    },
    rasmus22k: {
      country: "DK",
      language: "da",
      gender: "M",
      source: "acapela",
      arg: "Rasmus22k_HQ",
      desc: "Rasmus"
    },
    rikke22k: {
      country: "DK",
      language: "da",
      gender: "F",
      source: "acapela",
      arg: "Rikke22k_HQ",
      desc: "Rikke"
    },
    rikketransport22k: {
      country: "DK",
      language: "da",
      gender: "F",
      source: "acapela",
      arg: "RikkeTransport22k_HQ",
      desc: "Rikke (Transport)"
    },
    christinabtob22k: {
      country: "BE",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Christinabtob22k_HQ",
      desc: "Christina"
    },
    jeroen22k: {
      country: "BE",
      language: "nl",
      gender: "M",
      source: "acapela",
      arg: "Jeroen22k_HQ",
      desc: "Jeroen"
    },
    jeroenhappy22k: {
      country: "BE",
      language: "nl",
      gender: "M",
      source: "acapela",
      arg: "JeroenHappy22k_HQ",
      desc: "Jeroen (Happy)"
    },
    jeroensad22k: {
      country: "BE",
      language: "nl",
      gender: "M",
      source: "acapela",
      arg: "JeroenSad22k_HQ",
      desc: "Jeroen (Sad)"
    },
    sofie22k: {
      country: "BE",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Sofie22k_HQ",
      desc: "Sofie"
    },
    zoe22k: {
      country: "BE",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Zoe22k_HQ",
      desc: "Zoe"
    },
    daan22k: {
      country: "NL",
      language: "nl",
      gender: "M",
      source: "acapela",
      arg: "Daan22k_HQ",
      desc: "Daan"
    },
    femke22k: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Femke22k_HQ",
      desc: "Femke"
    },
    jasmijn22k: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Jasmijn22k_HQ",
      desc: "Jasmijn"
    },
    max22k: {
      country: "NL",
      language: "nl",
      gender: "M",
      source: "acapela",
      arg: "Max22k_HQ",
      desc: "Max"
    },
    merel22k: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Merel22k_HQ",
      desc: "Merel (Acapela)"
    },
    tessabtob22k: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Tessabtob22k_HQ",
      desc: "Tessa"
    },
    tessatransport22k: {
      country: "NL",
      language: "nl",
      gender: "F",
      source: "acapela",
      arg: "Tessatransport22k_HQ",
      desc: "Tessa (Transport)"
    },
    thijs22k: {
      country: "NL",
      language: "nl",
      gender: "M",
      source: "acapela",
      arg: "Thijs22k_HQ",
      desc: "Thijs"
    },
    nizar22k: {
      country: "SA",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Nizar22k_HQ",
      desc: "Nizar"
    },
    liam22k: {
      country: "AU",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Liam22k_HQ",
      desc: "Liam (Acapela)"
    },
    lisa22k: {
      country: "AU",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Lisa22k_HQ",
      desc: "Lisa (Acapela)"
    },
    olivia22k: {
      country: "AU",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Olivia22k_HQ",
      desc: "Olivia (Acapela)"
    },
    tyler22k: {
      country: "AU",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Tyler22k_HQ",
      desc: "Tyler"
    },
    melany22k: {
      country: "CA",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Melany22k_HQ",
      desc: "Melany"
    },
    julian22k: {
      country: "CA",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Julian22k_HQ",
      desc: "Julian"
    },
    victoria22k: {
      country: "CA",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Victoria22k_HQ",
      desc: "Victoria (Acapela)"
    },
    deepa22k: {
      country: "IN",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Deepa22k_HQ",
      desc: "Deepa"
    },
    vidhienglish22k: {
      country: "IN",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Vidhienglish22k_HQ",
      desc: "Vidhi"
    },
    nizareng22k: {
      country: "SA",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Nizareng22k_HQ",
      desc: "Nizar"
    },
    archie22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Archie22k_HQ",
      desc: "Archie"
    },
    eilidh22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Eilidh22k_HQ",
      desc: "Eilidh"
    },
    rhona22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Rhona22k_HQ",
      desc: "Rhona"
    },
    amelia22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Amelia22k_HQ",
      desc: "Amelia"
    },
    ameliateen22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "AmeliaTeen22k_HQ",
      desc: "Amelia (Teen)"
    },
    arthur22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Arthur22k_HQ",
      desc: "Arthur"
    },
    arthurteen22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "ArthurTeen22k_HQ",
      desc: "Arthur (Teen)"
    },
    caleb22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Caleb22k_HQ",
      desc: "Caleb"
    },
    calebteen22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "CalebTeen22k_HQ",
      desc: "Caleb (Teen)"
    },
    chloe22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Chloe22k_HQ",
      desc: "Chloe (Acapela)"
    },
    chloeteen22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "ChloeTeen22k_HQ",
      desc: "Chloe (Acapela, Teen)"
    },
    graham22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Graham22k_HQ",
      desc: "Graham"
    },
    harry22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Harry22k_HQ",
      desc: "Harry"
    },
    lucy22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Lucy22k_HQ",
      desc: "Lucy"
    },
    peter22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Peter22k_HQ",
      desc: "Peter"
    },
    peterhappy22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "PeterHappy22k_HQ",
      desc: "Peter (Happy)"
    },
    petersad22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "PeterSad22k_HQ",
      desc: "Peter (Sad)"
    },
    queenelizabeth22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "QueenElizabeth22k_HQ",
      desc: "Queen Elizabeth"
    },
    rachel22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Rachel22k_HQ",
      desc: "Rachel"
    },
    racheltransport22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "RachelTransport22k_HQ",
      desc: "Rachel (Transport)"
    },
    rosie22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Rosie22k_HQ",
      desc: "Rosie"
    },
    sophiabtob22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Sophiabtob22k_HQ",
      desc: "Sophia"
    },
    alfie22k: {
      country: "GB",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Alfie22k_HQ",
      desc: "Alfie"
    },
    amy22k: {
      country: "GB",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Amy22k_HQ",
      desc: "Amy (Acapela)"
    },
    alinora22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Alinora22k_HQ",
      desc: "Alinora"
    },
    baelara22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Baelara22k_HQ",
      desc: "Baelara"
    },
    camryn22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Camryn22k_HQ",
      desc: "Camryn"
    },
    darian22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Darian22k_HQ",
      desc: "Darian"
    },
    darius22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Darius22k_HQ",
      desc: "Darius"
    },
    eldowen22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Eldowen22k_HQ",
      desc: "Eldowen"
    },
    ella22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Ella22k_HQ",
      desc: "Ella"
    },
    emilioenglish22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "EmilioEnglish22k_HQ",
      desc: "Emilio"
    },
    faelena22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Faelena22k_HQ",
      desc: "Faelena"
    },
    gilthor22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Gilthor22k_HQ",
      desc: "Gilthor"
    },
    haldria22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Haldria22k_HQ",
      desc: "Haldria"
    },
    ilion22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Ilion22k_HQ",
      desc: "Ilion"
    },
    jorvik22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Jorvik22k_HQ",
      desc: "Jorvik"
    },
    josh22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Josh22k_HQ",
      desc: "Josh"
    },
    karen22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Karen22k_HQ",
      desc: "Karen (Acapela)"
    },
    kenny22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Kenny22k_HQ",
      desc: "Kenny"
    },
    laura22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Laura22k_HQ",
      desc: "Laura"
    },
    lily22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Lily22k_HQ",
      desc: "Lily"
    },
    lizzie22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Lizzie22k_HQ",
      desc: "Lizzie"
    },
    malik22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Malik22k_HQ",
      desc: "Malik"
    },
    micah22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Micah22k_HQ",
      desc: "Micah"
    },
    nelly22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Nelly22k_HQ",
      desc: "Nelly"
    },
    owen22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Owen22k_HQ",
      desc: "Owen"
    },
    rod22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Rod22k_HQ",
      desc: "Rod"
    },
    ryan22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Ryan22k_HQ",
      desc: "Ryan"
    },
    saul22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Saul22k_HQ",
      desc: "Saul"
    },
    scott22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Scott22k_HQ",
      desc: "Scott"
    },
    sharon22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Sharon22k_HQ",
      desc: "Sharon"
    },
    tamira22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Tamira22k_HQ",
      desc: "Tamira"
    },
    taylor22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Taylor22k_HQ",
      desc: "Taylor"
    },
    tiana22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Tiana22k_HQ",
      desc: "Tiana"
    },
    tracy22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "Tracy22k_HQ",
      desc: "Tracy"
    },
    valeriaenglish22k: {
      country: "US",
      language: "en",
      gender: "F",
      source: "acapela",
      arg: "ValeriaEnglish22k_HQ",
      desc: "Valeria"
    },
    will22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "Will22k_HQ",
      desc: "Will"
    },
    willbadguy22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillBadGuy22k_HQ",
      desc: "Will (Bad Guy)"
    },
    willfromafar22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillFromAfar22k_HQ",
      desc: "Will (From Afar)"
    },
    willhappy22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillHappy22k_HQ",
      desc: "Will (Happy)"
    },
    willlittlecreature22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillLittleCreature22k_HQ",
      desc: "Will (Little Creature)"
    },
    willoldman22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillOldMan22k_HQ",
      desc: "Will (Old Man)"
    },
    willsad22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillSad22k_HQ",
      desc: "Will (Sad)"
    },
    willupclose22k: {
      country: "US",
      language: "en",
      gender: "M",
      source: "acapela",
      arg: "WillUpClose22k_HQ",
      desc: "Will (Up Close)"
    },
    hanna22k: {
      country: "FO",
      language: "fo",
      gender: "F",
      source: "acapela",
      arg: "Hanna22k_HQ",
      desc: "Hanna"
    },
    hanus22k: {
      country: "FO",
      language: "fo",
      gender: "M",
      source: "acapela",
      arg: "Hanus22k_HQ",
      desc: "Hanus"
    },
    einar22k: {
      country: "FO",
      language: "fo",
      gender: "M",
      source: "acapela",
      arg: "Einar22k_HQ",
      desc: "Einar"
    },
    eva22k: {
      country: "FO",
      language: "fo",
      gender: "F",
      source: "acapela",
      arg: "Eva22k_HQ",
      desc: "Eva"
    },
    geir22k: {
      country: "FO",
      language: "fo",
      gender: "M",
      source: "acapela",
      arg: "Geir22k_HQ",
      desc: "Geir"
    },
    gunn22k: {
      country: "FO",
      language: "fo",
      gender: "M",
      source: "acapela",
      arg: "Gunn22k_HQ",
      desc: "Gunn"
    },
    karl22k: {
      country: "FO",
      language: "fo",
      gender: "M",
      source: "acapela",
      arg: "Karl22k_HQ",
      desc: "Karl"
    },
    katrina22k: {
      country: "FO",
      language: "fo",
      gender: "F",
      source: "acapela",
      arg: "Katrina22k_HQ",
      desc: "Katrina"
    },
    sanna22k: {
      country: "FI",
      language: "fi",
      gender: "F",
      source: "acapela",
      arg: "Sanna22k_HQ",
      desc: "Sanna (Acapela)"
    },
    "alice-be22k": {
      country: "BE",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Alice-BE22k_HQ",
      desc: "Alice (Belgium)"
    },
    "anais-be22k": {
      country: "BE",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Anais-BE22k_HQ",
      desc: "Anais (Belgium)"
    },
    "antoine-be22k": {
      country: "BE",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Antoine-BE22k_HQ",
      desc: "Antoine (Acapela, Belgium)"
    },
    "bruno-be22k": {
      country: "BE",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Bruno-BE22k_HQ",
      desc: "Bruno (Belgium)"
    },
    "claire-be22k": {
      country: "BE",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Claire-BE22k_HQ",
      desc: "Claire"
    },
    "julie-be22k": {
      country: "BE",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Julie-BE22k_HQ",
      desc: "Julie (Acapela, Belgium)"
    },
    "manon-be22k": {
      country: "BE",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Manon-BE22k_HQ",
      desc: "Manon (Belgium)"
    },
    "margaux-be22k": {
      country: "BE",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Margaux-BE22k_HQ",
      desc: "Margaux (Belgium)"
    },
    anthony22k: {
      country: "CA",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Anthony22k_HQ",
      desc: "Anthony"
    },
    julien22k: {
      country: "CA",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Julien22k_HQ",
      desc: "Julien"
    },
    louise22k: {
      country: "CA",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Louise22k_HQ",
      desc: "Louise (Acapela)"
    },
    melanie22k: {
      country: "CA",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Melanie22k_HQ",
      desc: "Melanie"
    },
    victoire22k: {
      country: "CA",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Victoire22k_HQ",
      desc: "Victoire"
    },
    alice22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Alice22k_HQ",
      desc: "Alice"
    },
    anais22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Anais22k_HQ",
      desc: "Anais"
    },
    anaisbtob22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Anaisbtob22k_HQ",
      desc: "Anais (Btob)"
    },
    antoine22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Antoine22k_HQ",
      desc: "Antoine (Acapela)"
    },
    antoinefromafar22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "AntoineFromAfar22k_HQ",
      desc: "Antoine (Acapela, From Afar)"
    },
    antoinehappy22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "AntoineHappy22k_HQ",
      desc: "Antoine (Acapela, Happy)"
    },
    antoinesad22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "AntoineSad22k_HQ",
      desc: "Antoine (Acapela, Sad)"
    },
    antoineupclose22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "AntoineUpClose22k_HQ",
      desc: "Antoine (Acapela, Up Close)"
    },
    bruno22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Bruno22k_HQ",
      desc: "Bruno"
    },
    claire22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Claire22k_HQ",
      desc: "Claire"
    },
    constance22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Constance22k_HQ",
      desc: "Constance"
    },
    taylorfrench22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "TaylorFrench22k_NT",
      desc: "Taylor"
    },
    elise22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Elise22k_HQ",
      desc: "Elise"
    },
    julie22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Julie22k_HQ",
      desc: "Julie (Acapela)"
    },
    manon22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Manon22k_HQ",
      desc: "Manon"
    },
    margaux22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "Margaux22k_HQ",
      desc: "Margaux"
    },
    margauxhappy22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "MargauxHappy22k_HQ",
      desc: "Margaux (Happy)"
    },
    margauxsad22k: {
      country: "FR",
      language: "fr",
      gender: "F",
      source: "acapela",
      arg: "MargauxSad22k_HQ",
      desc: "Margaux (Sad)"
    },
    valentin22k: {
      country: "FR",
      language: "fr",
      gender: "M",
      source: "acapela",
      arg: "Valentin22k_HQ",
      desc: "Valentin"
    },
    andreas22k: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "acapela",
      arg: "Andreas22k_HQ",
      desc: "Andreas"
    },
    ankebtob22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Ankebtob22k_HQ",
      desc: "Anke"
    },
    taylorgerman22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "TaylorGerman22k_NT",
      desc: "Taylor"
    },
    claudia22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Claudia22k_HQ",
      desc: "Claudia"
    },
    claudiasmile22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "ClaudiaSmile22k_HQ",
      desc: "Claudia (Smile)"
    },
    finn22k: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "acapela",
      arg: "Finn22k_HQ",
      desc: "Finn"
    },
    jonas22k: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "acapela",
      arg: "Jonas22k_HQ",
      desc: "Jonas"
    },
    julia22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Julia22k_HQ",
      desc: "Julia"
    },
    klaus22k: {
      country: "DE",
      language: "de",
      gender: "M",
      source: "acapela",
      arg: "Klaus22k_HQ",
      desc: "Klaus"
    },
    lea22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Lea22k_HQ",
      desc: "Lea"
    },
    leonie22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Leonie22k_HQ",
      desc: "Leonie"
    },
    mathilda22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Mathilda22k_HQ",
      desc: "Mathilda"
    },
    nele22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Nele22k_HQ",
      desc: "Nele"
    },
    sarah22k: {
      country: "DE",
      language: "de",
      gender: "F",
      source: "acapela",
      arg: "Sarah22k_HQ",
      desc: "Sarah"
    },
    dimitris22k: {
      country: "GR",
      language: "el",
      gender: "M",
      source: "acapela",
      arg: "Dimitris22k_HQ",
      desc: "Dimitris"
    },
    dimitrishappy22k: {
      country: "GR",
      language: "el",
      gender: "M",
      source: "acapela",
      arg: "DimitrisHappy22k_HQ",
      desc: "Dimitris (Happy)"
    },
    dimitrissad22k: {
      country: "GR",
      language: "el",
      gender: "M",
      source: "acapela",
      arg: "DimitrisSad22k_HQ",
      desc: "Dimitris (Sad)"
    },
    vidhi22k: {
      country: "IN",
      language: "hi",
      gender: "F",
      source: "acapela",
      arg: "Vidhi22k_HQ",
      desc: "Vidhi"
    },
    alessio22k: {
      country: "IT",
      language: "it",
      gender: "M",
      source: "acapela",
      arg: "Alessio22k_HQ",
      desc: "Alessio"
    },
    aurora22k: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "acapela",
      arg: "Aurora22k_HQ",
      desc: "Aurora"
    },
    barbarabtob22k: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "acapela",
      arg: "Barbarabtob22k_HQ",
      desc: "Barbara"
    },
    taylorItalian22k: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "acapela",
      arg: "TaylorItalian22k_NT",
      desc: "Taylor"
    },
    chiara22k: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "acapela",
      arg: "Chiara22k_HQ",
      desc: "Chiara"
    },
    fabiana22k: {
      country: "IT",
      language: "it",
      gender: "F",
      source: "acapela",
      arg: "Fabiana22k_HQ",
      desc: "Fabiana"
    },
    vittorio22k: {
      country: "IT",
      language: "it",
      gender: "M",
      source: "acapela",
      arg: "Vittorio22k_HQ",
      desc: "Vittorio"
    },
    sakura22k: {
      country: "JP",
      language: "ja",
      gender: "F",
      source: "acapela",
      arg: "Sakura22k_HQ",
      desc: "Sakura"
    },
    minji22k: {
      country: "KR",
      language: "ko",
      gender: "F",
      source: "acapela",
      arg: "Minji22k_HQ",
      desc: "Minji"
    },
    bente22k: {
      country: "no",
      language: "no",
      gender: "F",
      source: "acapela",
      arg: "Bente22k_HQ",
      desc: "Bente"
    },
    elias22k: {
      country: "no",
      language: "no",
      gender: "M",
      source: "acapela",
      arg: "Elias22k_HQ",
      desc: "Elias"
    },
    emilie22k: {
      country: "no",
      language: "no",
      gender: "F",
      source: "acapela",
      arg: "Emilie22k_HQ",
      desc: "Emilie"
    },
    ida22k: {
      country: "no",
      language: "no",
      gender: "F",
      source: "acapela",
      arg: "Ida22k_HQ",
      desc: "Ida"
    },
    kari22k: {
      country: "no",
      language: "no",
      gender: "M",
      source: "acapela",
      arg: "Kari22k_HQ",
      desc: "Kari"
    },
    olav22k: {
      country: "no",
      language: "no",
      gender: "M",
      source: "acapela",
      arg: "Olav22k_HQ",
      desc: "Olav"
    },
    ania22k: {
      country: "PL",
      language: "pl",
      gender: "F",
      source: "acapela",
      arg: "Ania22k_HQ",
      desc: "Ania"
    },
    antek22k: {
      country: "PL",
      language: "pl",
      gender: "M",
      source: "acapela",
      arg: "Antek22k_HQ",
      desc: "Antek"
    },
    gosia22k: {
      country: "PL",
      language: "pl",
      gender: "F",
      source: "acapela",
      arg: "Gosia22k_HQ",
      desc: "Gosia"
    },
    hania22k: {
      country: "PL",
      language: "pl",
      gender: "F",
      source: "acapela",
      arg: "Hania22k_HQ",
      desc: "Hania"
    },
    julka22k: {
      country: "PL",
      language: "pl",
      gender: "F",
      source: "acapela",
      arg: "Julka22k_HQ",
      desc: "Julka"
    },
    kuba22k: {
      country: "PL",
      language: "pl",
      gender: "M",
      source: "acapela",
      arg: "Kuba22k_HQ",
      desc: "Kuba"
    },
    piotr22k: {
      country: "PL",
      language: "pl",
      gender: "M",
      source: "acapela",
      arg: "Piotr22k_HQ",
      desc: "Piotr"
    },
    celia22k: {
      country: "PT",
      language: "pt",
      gender: "F",
      source: "acapela",
      arg: "Celia22k_HQ",
      desc: "Celia"
    },
    isabel22k: {
      country: "PT",
      language: "pt",
      gender: "F",
      source: "acapela",
      arg: "Isabel22k_HQ",
      desc: "Isabel"
    },
    rui22k: {
      country: "PT",
      language: "pt",
      gender: "M",
      source: "acapela",
      arg: "Rui22k_HQ",
      desc: "Rui"
    },
    gabriela22k: {
      country: "BR",
      language: "pt",
      gender: "F",
      source: "acapela",
      arg: "Gabriela22k_HQ",
      desc: "Gabriela (Acapela)"
    },
    marcia22k: {
      country: "BR",
      language: "pt",
      gender: "F",
      source: "acapela",
      arg: "Marcia22k_HQ",
      desc: "Marcia"
    },
    sergio22k: {
      country: "BR",
      language: "pt",
      gender: "M",
      source: "acapela",
      arg: "Sergio22k_HQ",
      desc: "Sergio"
    },
    alyona22k: {
      country: "RU",
      language: "ru",
      gender: "F",
      source: "acapela",
      arg: "Alyona22k_HQ",
      desc: "Alyona"
    },
    lena22k: {
      country: "RU",
      language: "ru",
      gender: "F",
      source: "acapela",
      arg: "Lena22k_HQ",
      desc: "Lena"
    },
    elle22k: {
      country: "no",
      language: "se",
      gender: "F",
      source: "acapela",
      arg: "Elle22k_NT",
      desc: "Elle"
    },
    biera22k: {
      country: "no",
      language: "se",
      gender: "M",
      source: "acapela",
      arg: "Biera22k_NT",
      desc: "Biera"
    },
    anabtob22k: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Anabtob22k_HQ",
      desc: "Ana (Acapela)"
    },
    antonio22k: {
      country: "ES",
      language: "es",
      gender: "M",
      source: "acapela",
      arg: "Antonio22k_HQ",
      desc: "Antonio"
    },
    elenabtob22k: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Elenabtob22k_HQ",
      desc: "Elena"
    },
    taylorspanish22k: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "TaylorSpanish22k_NT",
      desc: "Taylor (Castilian)"
    },
    ines22k: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Ines22k_HQ",
      desc: "Ines"
    },
    maria22k: {
      country: "ES",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Maria22k_HQ",
      desc: "Maria"
    },
    carlos22k: {
      country: "US",
      language: "es",
      gender: "M",
      source: "acapela",
      arg: "Carlos22k_HQ",
      desc: "Carlos (Acapela)"
    },
    carmen22k: {
      country: "US",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Carmen22k_HQ",
      desc: "Carmen (Acapela)"
    },
    daniela22k: {
      country: "US",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Daniela22k_HQ",
      desc: "Daniela (Acapela)"
    },
    diego22k: {
      country: "US",
      language: "es",
      gender: "M",
      source: "acapela",
      arg: "Diego22k_HQ",
      desc: "Diego (Acapela)"
    },
    emilio22k: {
      country: "US",
      language: "es",
      gender: "M",
      source: "acapela",
      arg: "Emilio22k_HQ",
      desc: "Emilio"
    },
    taylorusspanish22k: {
      country: "US",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "TaylorUSSpanish22k_NT",
      desc: "Taylor (American)"
    },
    rodrigo22k: {
      country: "US",
      language: "es",
      gender: "M",
      source: "acapela",
      arg: "Rodrigo22k_HQ",
      desc: "Rodrigo"
    },
    rosa22k: {
      country: "US",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Rosa22k_HQ",
      desc: "Rosa (Acapela)"
    },
    valeria22k: {
      country: "US",
      language: "es",
      gender: "F",
      source: "acapela",
      arg: "Valeria22k_HQ",
      desc: "Valeria"
    },
    taylorswedish22k: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "acapela",
      arg: "TaylorSwedish22k_NT",
      desc: "Taylor"
    },
    elin22k: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "acapela",
      arg: "Elin22k_HQ",
      desc: "Elin"
    },
    emil22k: {
      country: "SE",
      language: "sv",
      gender: "M",
      source: "acapela",
      arg: "Emil22k_HQ",
      desc: "Emil"
    },
    emma22k: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "acapela",
      arg: "Emma22k_HQ",
      desc: "Emma"
    },
    erik22k: {
      country: "SE",
      language: "sv",
      gender: "M",
      source: "acapela",
      arg: "Erik22k_HQ",
      desc: "Erik"
    },
    filip22k: {
      country: "SE",
      language: "sv",
      gender: "M",
      source: "acapela",
      arg: "Filip22k_HQ",
      desc: "Filip"
    },
    freja22k: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "acapela",
      arg: "Freja22k_HQ",
      desc: "Freja"
    },
    kal22k: {
      country: "SE",
      language: "sv",
      gender: "M",
      source: "acapela",
      arg: "Kal22k_HQ",
      desc: "Kal"
    },
    mia22k: {
      country: "SE",
      language: "sv",
      gender: "F",
      source: "acapela",
      arg: "Mia22k_HQ",
      desc: "Mia"
    },
    samuel22k: {
      country: "FI",
      language: "sv",
      gender: "M",
      source: "acapela",
      arg: "Samuel22k_HQ",
      desc: "Samuel"
    },
    ipek22k: {
      country: "TR",
      language: "tr",
      gender: "F",
      source: "acapela",
      arg: "Ipek22k_HQ",
      desc: "Ipek"
    },
    zeynep22k: {
      country: "TR",
      language: "tr",
      gender: "F",
      source: "acapela",
      arg: "Zeynep22k_HQ",
      desc: "Zeynep (Acapela)"
    },
    choirboyi: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 20],
      source: "vocalware",
      desc: "Choirboy I"
    },
    choirboyii: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 21],
      source: "vocalware",
      desc: "Choirboy II"
    },
    colossus: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 10],
      source: "vocalware",
      desc: "Colossus"
    },
    crisper: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 13],
      source: "vocalware",
      desc: "Crisper"
    },
    fastfred: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 15],
      source: "vocalware",
      desc: "Fast Fred"
    },
    giant: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 2],
      source: "vocalware",
      desc: "Giant"
    },
    martian: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 8],
      source: "vocalware",
      desc: "Martian"
    },
    mellowyellow: {
      country: "EN",
      language: "en",
      gender: "F",
      arg: [6, 1, 11],
      source: "vocalware",
      desc: "Mellow Yellow"
    },
    milktoast: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 18],
      source: "vocalware",
      desc: "Milk Toast"
    },
    munchkin: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 9],
      source: "vocalware",
      desc: "Munchkin"
    },
    nerd: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 17],
      source: "vocalware",
      desc: "Nerd"
    },
    oldwoman: {
      country: "EN",
      language: "en",
      gender: "F",
      arg: [6, 1, 6],
      source: "vocalware",
      desc: "Old Woman"
    },
    robotoid: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 7],
      source: "vocalware",
      desc: "Robotoid"
    },
    tipsy: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 19],
      source: "vocalware",
      desc: "Tipsy"
    },
    we_do_a_little_trolling: {
      country: "EN",
      language: "en",
      gender: "M",
      arg: [6, 1, 16],
      source: "vocalware",
      desc: "Troll"
    },
    tiktok_en_us_001: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "en_us_001",
      source: "tiktok",
      desc: "US Female (TikTok)"
    },
    tiktok_en_us_006: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_us_006",
      source: "tiktok",
      desc: "US Male 1 (TikTok)"
    },
    tiktok_en_us_007: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_us_007",
      source: "tiktok",
      desc: "US Male 2 (TikTok)"
    },
    tiktok_en_us_009: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_us_009",
      source: "tiktok",
      desc: "US Male 3 (TikTok)"
    },
    tiktok_en_us_010: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_us_010",
      source: "tiktok",
      desc: "US Male 4 (TikTok)"
    },
    tiktok_en_uk_001: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: "en_uk_001",
      source: "tiktok",
      desc: "UK Male 1 (TikTok)"
    },
    tiktok_en_uk_003: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: "en_uk_003",
      source: "tiktok",
      desc: "UK Male 2 (TikTok)"
    },
    tiktok_en_au_001: {
      country: "AU",
      language: "en",
      gender: "F",
      arg: "en_au_001",
      source: "tiktok",
      desc: "Australia Female (TikTok)"
    },
    tiktok_en_au_002: {
      country: "AU",
      language: "en",
      gender: "M",
      arg: "en_au_002",
      source: "tiktok",
      desc: "Australia Male (TikTok)"
    },
    tiktok_fr_001: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: "fr_001",
      source: "tiktok",
      desc: "France Male 1 (TikTok)"
    },
    tiktok_fr_002: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: "fr_002",
      source: "tiktok",
      desc: "France Male 2 (TikTok)"
    },
    tiktok_de_001: {
      country: "DE",
      language: "de",
      gender: "F",
      arg: "de_001",
      source: "tiktok",
      desc: "Germany Female (TikTok)"
    },
    tiktok_de_002: {
      country: "DE",
      language: "de",
      gender: "M",
      arg: "de_002",
      source: "tiktok",
      desc: "Germany Male (TikTok)"
    },
    tiktok_es_002: {
      country: "ES",
      language: "es",
      gender: "M",
      arg: "es_002",
      source: "tiktok",
      desc: "Spain Male (TikTok)"
    },
    tiktok_es_mx_002: {
      country: "MX",
      language: "es",
      gender: "M",
      arg: "es_mx_002",
      source: "tiktok",
      desc: "Mexico Male (TikTok)"
    },
    tiktok_br_003: {
      country: "BR",
      language: "pt",
      gender: "F",
      arg: "br_003",
      source: "tiktok",
      desc: "Brazil Female 2 (TikTok)"
    },
    tiktok_br_004: {
      country: "BR",
      language: "pt",
      gender: "F",
      arg: "br_004",
      source: "tiktok",
      desc: "Brazil Female 3 (TikTok)"
    },
    tiktok_br_005: {
      country: "BR",
      language: "pt",
      gender: "M",
      arg: "br_005",
      source: "tiktok",
      desc: "Brazil Male (TikTok)"
    },
    tiktok_id_001: {
      country: "ID",
      language: "id",
      gender: "F",
      arg: "id_001",
      source: "tiktok",
      desc: "Indonesia Female (TikTok)"
    },
    tiktok_jp_001: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: "jp_001",
      source: "tiktok",
      desc: "Japan Female 1 (TikTok)"
    },
    tiktok_jp_003: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: "jp_003",
      source: "tiktok",
      desc: "Japan Female 2 (TikTok)"
    },
    tiktok_jp_005: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: "jp_005",
      source: "tiktok",
      desc: "Japan Female 3 (TikTok)"
    },
    tiktok_jp_006: {
      country: "JP",
      language: "ja",
      gender: "M",
      arg: "jp_006",
      source: "tiktok",
      desc: "Japan Male (TikTok)"
    },
    tiktok_kr_002: {
      country: "KR",
      language: "ko",
      gender: "M",
      arg: "kr_002",
      source: "tiktok",
      desc: "Korea Male 1 (TikTok)"
    },
    tiktok_kr_004: {
      country: "KR",
      language: "ko",
      gender: "M",
      arg: "kr_004",
      source: "tiktok",
      desc: "Korea Male 2 (TikTok)"
    },
    tiktok_kr_003: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: "kr_003",
      source: "tiktok",
      desc: "Korea Female (TikTok)"
    },
    tiktok_en_female_f08_salut_damour: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "en_female_f08_salut_damour",
      source: "tiktok",
      desc: "Alto (TikTok)"
    },
    tiktok_en_male_m03_lobby: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_male_m03_lobby",
      source: "tiktok",
      desc: "Tenor (TikTok)"
    },
    tiktok_en_male_m03_sunshine_soon: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_male_m03_sunshine_soon",
      source: "tiktok",
      desc: "Sunshine Soon (TikTok)"
    },
    tiktok_en_female_f08_warmy_breeze: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "en_female_f08_warmy_breeze",
      source: "tiktok",
      desc: "Warmy Breeze (TikTok)"
    },
    tiktok_en_female_ht_f08_glorious: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "en_female_ht_f08_glorious",
      source: "tiktok",
      desc: "Glorious (TikTok)"
    },
    tiktok_en_male_sing_funny_it_goes_up: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_male_sing_funny_it_goes_up",
      source: "tiktok",
      desc: "It Goes Up (TikTok)"
    },
    tiktok_en_male_m2_xhxs_m03_silly: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "en_male_m2_xhxs_m03_silly",
      source: "tiktok",
      desc: "Chipmunk (TikTok)"
    },
    tiktok_en_female_ht_f08_wonderful_world: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "en_female_ht_f08_wonderful_world",
      source: "tiktok",
      desc: "Dramatic (TikTok)"
    },
    sl_brian: {
      country: "GB",
      language: "en",
      gender: "M",
      arg: "Brian",
      source: "streamlabs",
      desc: "Brian (Streamlabs)"
    },
    sl_amy: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: "Amy",
      source: "streamlabs",
      desc: "Amy (Streamlabs)"
    },
    sl_emma: {
      country: "GB",
      language: "en",
      gender: "F",
      arg: "Emma",
      source: "streamlabs",
      desc: "Emma (Streamlabs)"
    },
    sl_geraint: {
      country: "CY",
      language: "en",
      gender: "M",
      arg: "Geraint",
      source: "streamlabs",
      desc: "Geraint"
    },
    sl_russell: {
      country: "AU",
      language: "en",
      gender: "M",
      arg: "Russell",
      source: "streamlabs",
      desc: "Russell"
    },
    sl_nicole: {
      country: "AU",
      language: "en",
      gender: "F",
      arg: "Nicole",
      source: "streamlabs",
      desc: "Nicole (Streamlabs)"
    },
    joey: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "Joey",
      source: "streamlabs",
      desc: "Joey (Streamlabs)"
    },
    sl_justin: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "Justin",
      source: "streamlabs",
      desc: "Justin (Streamlabs)"
    },
    sl_matthew: {
      country: "US",
      language: "en",
      gender: "M",
      arg: "Matthew",
      source: "streamlabs",
      desc: "Matthew"
    },
    sl_ivy: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "Ivy",
      source: "streamlabs",
      desc: "Ivy (Streamlabs)"
    },
    sl_joanna: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "Joanna",
      source: "streamlabs",
      desc: "Joanna (Streamlabs)"
    },
    sl_Kendra: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "Kendra",
      source: "streamlabs",
      desc: "Kendra (Streamlabs)"
    },
    sl_Kimberly: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "Kimberly",
      source: "streamlabs",
      desc: "Kimberly (Streamlabs)"
    },
    sl_Salli: {
      country: "US",
      language: "en",
      gender: "F",
      arg: "Salli",
      source: "streamlabs",
      desc: "Salli"
    },
    sl_Raveena: {
      country: "IN",
      language: "en",
      gender: "F",
      arg: "Raveena",
      source: "streamlabs",
      desc: "Raveena"
    },
    sl_Zeina: {
      country: "AR",
      language: "ar",
      gender: "F",
      arg: "Zeina",
      source: "streamlabs",
      desc: "Zeina"
    },
    sl_zhiyu: {
      country: "CN",
      language: "zh",
      gender: "F",
      arg: "Zhiyu",
      source: "streamlabs",
      desc: "Zhiyu"
    },
    sl_Mads: {
      country: "DK",
      language: "da",
      gender: "M",
      arg: "Mads",
      source: "streamlabs",
      desc: "Mads"
    },
    sl_Naja: {
      country: "DK",
      language: "da",
      gender: "F",
      arg: "Naja",
      source: "streamlabs",
      desc: "Naja"
    },
    sl_Ruben: {
      country: "NL",
      language: "nl",
      gender: "M",
      arg: "Ruben",
      source: "streamlabs",
      desc: "Ruben"
    },
    sl_Lotte: {
      country: "NL",
      language: "nl",
      gender: "F",
      arg: "Lotte",
      source: "streamlabs",
      desc: "Lotte"
    },
    sl_Mathieu: {
      country: "FR",
      language: "fr",
      gender: "M",
      arg: "Mathieu",
      source: "streamlabs",
      desc: "Mathieu"
    },
    sl_Celine: {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: "Celine",
      source: "streamlabs",
      desc: "Celine"
    },
    "sl_Le-a": {
      country: "FR",
      language: "fr",
      gender: "F",
      arg: "Lea",
      source: "streamlabs",
      desc: "Lea"
    },
    sl_Chantal: {
      country: "CA",
      language: "fr",
      gender: "F",
      arg: "Chantal",
      source: "streamlabs",
      desc: "Chantal"
    },
    sl_Hans: {
      country: "DE",
      language: "de",
      gender: "M",
      arg: "Hans",
      source: "streamlabs",
      desc: "Hans"
    },
    sl_Marlene: {
      country: "DE",
      language: "de",
      gender: "F",
      arg: "Marlene",
      source: "streamlabs",
      desc: "Marlene"
    },
    sl_Vicki: {
      country: "DE",
      language: "de",
      gender: "F",
      arg: "Vicki",
      source: "streamlabs",
      desc: "Vicki"
    },
    sl_Aditi: {
      country: "IN",
      language: "hi",
      gender: "F",
      arg: "Aditi",
      source: "streamlabs",
      desc: "Aditi"
    },
    sl_Karl: {
      country: "IS",
      language: "is",
      gender: "M",
      arg: "Karl",
      source: "streamlabs",
      desc: "Karl"
    },
    sl_Dora: {
      country: "IS",
      language: "is",
      gender: "F",
      arg: "Dora",
      source: "streamlabs",
      desc: "Dora"
    },
    sl_Carla: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: "Carla",
      source: "streamlabs",
      desc: "Carla"
    },
    sl_Bianca: {
      country: "IT",
      language: "it",
      gender: "F",
      arg: "Bianca",
      source: "streamlabs",
      desc: "Bianca"
    },
    sl_Giorgio: {
      country: "IT",
      language: "it",
      gender: "M",
      arg: "Giorgio",
      source: "streamlabs",
      desc: "Giorgio"
    },
    sl_Takumi: {
      country: "JP",
      language: "ja",
      gender: "M",
      arg: "Takumi",
      source: "streamlabs",
      desc: "Takumi"
    },
    sl_Mizuki: {
      country: "JP",
      language: "ja",
      gender: "F",
      arg: "Mizuki",
      source: "streamlabs",
      desc: "Mizuki"
    },
    sl_Seoyeon: {
      country: "KR",
      language: "ko",
      gender: "F",
      arg: "Seoyeon",
      source: "streamlabs",
      desc: "Seoyeon"
    },
    sl_Liv: {
      country: "NO",
      language: "no",
      gender: "F",
      arg: "Liv",
      source: "streamlabs",
      desc: "Liv"
    },
    sl_Ewa: {
      country: "PL",
      language: "pl",
      gender: "F",
      arg: "Ewa",
      source: "streamlabs",
      desc: "Ewa"
    },
    sl_Maja: {
      country: "PL",
      language: "pl",
      gender: "F",
      arg: "Maja",
      source: "streamlabs",
      desc: "Maja"
    },
    sl_Jacek: {
      country: "PL",
      language: "pl",
      gender: "M",
      arg: "Jacek",
      source: "streamlabs",
      desc: "Jacek"
    },
    sl_Jan: {
      country: "PL",
      language: "pl",
      gender: "M",
      arg: "Jan",
      source: "streamlabs",
      desc: "Jan"
    },
    sl_Ricardo: {
      country: "BR",
      language: "pt",
      gender: "M",
      arg: "Ricardo",
      source: "streamlabs",
      desc: "Ricardo"
    },
    sl_Camila: {
      country: "BR",
      language: "pt",
      gender: "F",
      arg: "Camila",
      source: "streamlabs",
      desc: "Camila"
    },
    sl_Vitoria: {
      country: "BR",
      language: "pt",
      gender: "F",
      arg: "Vitoria",
      source: "streamlabs",
      desc: "Vitoria"
    },
    sl_Cristiano: {
      country: "PT",
      language: "pt",
      gender: "M",
      arg: "Cristiano",
      source: "streamlabs",
      desc: "Cristiano"
    },
    sl_Ines: {
      country: "PT",
      language: "pt",
      gender: "F",
      arg: "Ines",
      source: "streamlabs",
      desc: "Ines"
    },
    sl_Carmen: {
      country: "RO",
      language: "ro",
      gender: "F",
      arg: "Carmen",
      source: "streamlabs",
      desc: "Carmen (Streamlabs)"
    },
    sl_Maxim: {
      country: "RU",
      language: "ru",
      gender: "M",
      arg: "Maxim",
      source: "streamlabs",
      desc: "Maxim"
    },
    sl_Tatyana: {
      country: "RU",
      language: "ru",
      gender: "F",
      arg: "Tatyana",
      source: "streamlabs",
      desc: "Tatyana"
    },
    sl_Enrique: {
      country: "ES",
      language: "es",
      gender: "M",
      arg: "Enrique",
      source: "streamlabs",
      desc: "Enrique (Streamlabs)"
    },
    sl_Conchita: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: "Conchita",
      source: "streamlabs",
      desc: "Conchita"
    },
    sl_Lucia: {
      country: "ES",
      language: "es",
      gender: "F",
      arg: "Lucia",
      source: "streamlabs",
      desc: "Lucia (Streamlabs)"
    },
    sl_Mia: {
      country: "MX",
      language: "es",
      gender: "F",
      arg: "Mia",
      source: "streamlabs",
      desc: "Mia"
    },
    sl_Miguel: {
      country: "US",
      language: "es",
      gender: "M",
      arg: "Miguel",
      source: "streamlabs",
      desc: "Miguel (Streamlabs)"
    },
    sl_Lupe: {
      country: "US",
      language: "es",
      gender: "F",
      arg: "Lupe",
      source: "streamlabs",
      desc: "Lupe"
    },
    sl_Penelope: {
      country: "US",
      language: "es",
      gender: "F",
      arg: "Penelope",
      source: "streamlabs",
      desc: "Penelope"
    },
    sl_Astrid: {
      country: "SE",
      language: "se",
      gender: "F",
      arg: "Astrid",
      source: "streamlabs",
      desc: "Astrid"
    },
    sl_Filiz: {
      country: "TR",
      language: "tr",
      gender: "M",
      arg: "Filiz",
      source: "streamlabs",
      desc: "Filiz (Streamlabs)"
    },
    sl_Gwyneth: {
      country: "CY",
      language: "cy",
      gender: "F",
      arg: "Gwyneth",
      source: "streamlabs",
      desc: "Gwyneth"
    }
  },
  languages: {
    hi: "Hindi",
    ku: "Kurdish",
    az: "Azeri",
    ur: "Urdu",
    th: "Thai",
    el: "Greek",
    fi: "Suomi",
    ar: "Arabic",
    de: "German",
    fr: "French",
    da: "Danish",
    en: "English",
    es: "Spanish",
    ca: "Catalan",
    ru: "Russian",
    it: "Italian",
    tr: "Turkish",
    zh: "Chinese",
    ja: "Japanese",
    ro: "Romanian",
    no: "Norwegian",
    va: "Valencian",
    pt: "Portuguese",
    eo: "Esparanto",
    gl: "Galician",
    sv: "Swedish",
    ko: "Korean",
    pl: "Polish",
    nl: "Dutch",
    cy: "Welsh",
    is: "Icelandic",
    fo: "Faroese",
    cs: "Czech",
    gd: "Scottish Gaelic",
    se: "Northern S\xE1mi",
    id: "Indonesian"
  }
};

// src/main/server/models/tts.ts
function processVoice(voiceName, text) {
  return new Promise(async (resolve2, rej) => {
    const voice = voices_default.voices[voiceName];
    if (typeof voice == "undefined") {
      return rej("Requested voice is unavailable");
    }
    text = text.trim();
    try {
      switch (voice.source) {
        case "acapela": {
          text = text.slice(0, 2999);
          const query = new URLSearchParams({
            voice: voice.arg,
            text,
            output: "stream",
            type: "mp3",
            samplerate: "22050",
            token: "bd8b22e3e5ebbaa05ea0055aec4e16c357c29486"
          }).toString();
          const req = import_https2.default.get(
            {
              hostname: "www.acapela-cloud.com",
              path: `/api/command/?${query}`
            },
            (r) => {
              try {
                if (r.statusCode != 200) {
                  return rej("Acapela error occurred");
                }
                resolve2(r);
              } catch (e) {
                rej(e);
              }
            }
          );
          req.on("error", rej);
          break;
        }
        case "cepstral": {
          import_https2.default.get("https://www.cepstral.com/en/demos", async (r) => {
            r.on("error", (e) => rej(e));
            const cookie = r.headers["set-cookie"];
            const q = new URLSearchParams({
              voiceText: text,
              voice: voice.arg,
              createTime: "666",
              rate: "170",
              pitch: "1",
              sfx: "none"
            }).toString();
            import_https2.default.get(
              {
                hostname: "www.cepstral.com",
                path: `/demos/createAudio.php?${q}`,
                headers: { Cookie: cookie }
              },
              (r2) => {
                let body = "";
                r2.on("error", (e) => rej(e));
                r2.on("data", (c) => body += c);
                r2.on("end", () => {
                  const json = JSON.parse(body);
                  import_https2.default.get(`https://www.cepstral.com${json.mp3_loc}`, (r3) => {
                    r3.on("error", (e) => rej(e));
                    resolve2(r3);
                  });
                });
              }
            );
          });
          break;
        }
        case "cereproc": {
          const req = import_https2.default.request(
            {
              hostname: "app.cereproc.com",
              path: "/live-demo?ajax_form=1&_wrapper_format=drupal_ajax",
              method: "POST",
              headers: {
                "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
                "origin": "https://app.cereproc.com",
                "referer": "https://app.cereproc.com/live-demo",
                "x-requested-with": "XMLHttpRequest"
              }
            },
            async (r) => {
              try {
                if (r.statusCode != 200) {
                  return rej("Cereproc error occurred");
                }
                let data = "";
                r.on("data", (d) => data += d);
                await (0, import_events.once)(r, "end");
                const array = JSON.parse(data);
                const resultElem = array.find((c) => {
                  return c.selector && c.selector == "#live-demo-result";
                });
                const start = resultElem.data.indexOf("https://cerevoice.s3.amazonaws.com");
                const end = resultElem.data.indexOf(".wav", start) + 4;
                const url2 = resultElem.data.slice(start, end);
                import_https2.default.get(url2, async (r2) => {
                  try {
                    if (r2.statusCode != 200) {
                      return rej("Cereproc error occurred");
                    }
                    resolve2(await fileUtil_default.convertToMp3(r2, "wav"));
                  } catch (e) {
                    rej(e);
                  }
                });
              } catch (e) {
                rej(e);
              }
            }
          );
          req.on("error", rej);
          req.end(new URLSearchParams({
            text,
            voice: voice.arg,
            form_id: "live_demo_form"
          }).toString());
          break;
        }
        case "streamlabs": {
          const query = new URLSearchParams({
            voice: voice.arg,
            text
          }).toString();
          const req = import_https2.default.get(
            {
              hostname: "streamlabs.com",
              path: `/polly/speak?${query}`,
              method: "POST",
              headers: {
                "referer": "https://streamlabs.com"
              }
            },
            (r) => {
              let body = "";
              r.on("data", (d) => body += d);
              r.on("end", () => {
                try {
                  const json = JSON.parse(body);
                  if (!json.success) {
                    return rej("Streamlabs error: " + json.message);
                  }
                  const url2 = json.speak_url;
                  import_https2.default.get(url2, resolve2);
                } catch (e) {
                  return rej(e);
                }
              });
            }
          );
          req.on("error", (e) => rej(e));
          break;
        }
        case "readloud": {
          const body = new URLSearchParams({
            but1: text,
            butS: "0",
            butP: "0",
            butPauses: "0",
            butt0: "Submit"
          }).toString();
          const req = import_https2.default.request(
            {
              hostname: "readloud.net",
              path: voice.arg,
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded"
              }
            },
            (r) => {
              let buffers = [];
              r.on("error", (e) => rej(e));
              r.on("data", (b) => buffers.push(b));
              r.on("end", () => {
                const html = Buffer.concat(buffers);
                const beg = html.indexOf("/tmp/");
                const end = html.indexOf("mp3", beg) + 3;
                const sub = html.subarray(beg, end).toString();
                import_https2.default.get(`https://readloud.net${sub}`, (r2) => {
                  r2.on("error", (e) => rej(e));
                  resolve2(r2);
                });
              });
            }
          ).on("error", (e) => rej(e));
          req.end(body);
          break;
        }
        case "svox2": {
          const q = new URLSearchParams({
            speed: "0",
            apikey: "38fcab81215eb701f711df929b793a89",
            text,
            action: "convert",
            voice: voice.arg,
            format: "mp3",
            e: "audio.mp3"
          }).toString();
          import_https2.default.get(`https://api.ispeech.org/api/rest?${q}`, resolve2).on("error", rej);
          break;
        }
        case "tiktok": {
          text = text.slice(0, 199);
          const query = new URLSearchParams({
            aid: "1233",
            req_text: text,
            region: voice.country,
            text_speaker: voice.arg
          }).toString();
          const req = import_https2.default.request(
            {
              hostname: "api16-normal-useast5.us.tiktokv.com",
              path: `/media/api/text/speech/invoke/?${query}`,
              method: "POST",
              headers: {
                "cache-control": "no-cache",
                "content-type": "application/json",
                "cookie": "sessionid=cc11cb1a8f38fd855aad30660349dd8a",
                "responsetype": "ResponseType.json",
                "sdk-version": "2",
                "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:98.0) Gecko/20100101 Firefox/98.0"
              }
            },
            (r) => {
              let body = "";
              r.on("error", (e) => rej(e));
              r.on("data", (c) => body += c);
              r.on("end", () => {
                try {
                  const json = JSON.parse(body);
                  if (json.status_code != 0) {
                    return rej(`TikTok error: ${json.status_code} - ${json.message}`);
                  }
                  resolve2(Buffer.from(json.data.v_str, "base64"));
                } catch (e) {
                  return rej(e);
                }
              });
            }
          );
          req.on("error", (e) => rej(e));
          req.end();
          break;
        }
        case "vocalware": {
          const [EID, LID, VID] = voice.arg;
          const q = new URLSearchParams({
            EID,
            LID,
            VID,
            TXT: text,
            EXT: "mp3",
            FNAME: "",
            ACC: "15679",
            SceneID: "2703396",
            HTTP_ERR: ""
          }).toString();
          console.log(`https://cache-a.oddcast.com/tts/genB.php?${q}`);
          import_https2.default.get(
            {
              hostname: "cache-a.oddcast.com",
              path: `/tts/genB.php?${q}`,
              headers: {
                "Host": "cache-a.oddcast.com",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:107.0) Gecko/20100101 Firefox/107.0",
                "Accept": "*/*",
                "Accept-Language": "en-US,en;q=0.5",
                "Accept-Encoding": "gzip, deflate, br",
                "Origin": "https://www.oddcast.com",
                "DNT": 1,
                "Connection": "keep-alive",
                "Referer": "https://www.oddcast.com/",
                "Sec-Fetch-Dest": "empty",
                "Sec-Fetch-Mode": "cors",
                "Sec-Fetch-Site": "same-site"
              }
            },
            resolve2
          ).on("error", rej);
          break;
        }
        case "nuance": {
          const q = new URLSearchParams({
            voice_name: voice.arg,
            speak_text: text
          }).toString();
          import_https2.default.get(`https://voicedemo.codefactoryglobal.com/generate_audio.asp?${q}`, resolve2).on("error", rej);
          break;
        }
        case "svox": {
          const q = new URLSearchParams({
            speed: "0",
            apikey: "ispeech-listenbutton-betauserkey",
            text,
            action: "convert",
            voice: voice.arg,
            format: "mp3",
            e: "audio.mp3"
          }).toString();
          import_https2.default.get(`https://api.ispeech.org/api/rest?${q}`, resolve2).on("error", rej);
          break;
        }
        default: {
          return rej("Not implemented");
        }
      }
    } catch (e) {
      return rej(e);
    }
  });
}

// src/main/server/routes/tts.ts
var group6 = new import_httpz6.default.Group();
var voices = voices_default.voices;
var langs = {};
Object.keys(voices).forEach((i) => {
  const v = voices[i], l = v.language;
  langs[l] = langs[l] || [];
  langs[l].push(`<voice id="${i}" desc="${v.desc}" sex="${v.gender}" demo-url="" country="${v.country}" plus="N"/>`);
});
var xml = `${'<?xml version="1.0" encoding="utf-8"?>'}<voices>${Object.keys(langs).sort().map((i) => {
  const v = langs[i], l = voices_default.languages[i];
  return `<language id="${i}" desc="${l}">${v.join("")}</language>`;
}).join("")}</voices>`;
group6.route("POST", "/goapi/getTextToSpeechVoices/", (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=UTF-8");
  res.end(xml);
});
group6.route("POST", "/goapi/convertTextToSoundAsset/", async (req, res) => {
  const { voice, text: rawText } = req.body;
  if (!voice || !rawText) {
    return res.status(400).end();
  }
  const filepath = (0, import_tempfile2.default)(".mp3");
  const writeStream = import_fs13.default.createWriteStream(filepath);
  const text = rawText.substring(0, 320);
  processVoice(voice, text).then((data) => {
    if (typeof data.on == "function") {
      data.pipe(writeStream);
    } else {
      writeStream.end(data);
    }
    writeStream.on("close", async () => {
      const duration = await (0, import_mp3_duration2.default)(filepath) * 1e3;
      const meta = {
        duration,
        type: "sound",
        subtype: "tts",
        title: `[${voices[voice].desc}] ${text}`
      };
      const id = await AssetModel.save(filepath, "mp3", meta);
      res.end(`0<response><asset><id>${id}</id><enc_asset_id>${id}</enc_asset_id><type>sound</type><subtype>tts</subtype><title>${meta.title}</title><published>0</published><tags></tags><duration>${meta.duration}</duration><downloadtype>progressive</downloadtype><file>${id}</file></asset></response>`);
    });
  }).catch((e) => {
    console.error("Error generating TTS:", e);
    res.end(`1<error><code>ERR_ASSET_404</code><message>${e}</message><text></text></error>`);
  });
});
var tts_default = group6;

// src/main/server/routes/watermark.ts
var import_fs15 = require("fs");
var import_file_type2 = __toESM(require_file_type());
var import_httpz7 = __toESM(require_lib());
var import_sharp2 = __toESM(require("sharp"));

// src/main/server/models/watermark.ts
var import_fs14 = __toESM(require("fs"));
var import_path11 = __toESM(require("path"));
var WatermarkModel = class {
  /**
   * returns a list of watermarks
   */
  static list() {
    const list = database_default.select("watermarks");
    return list;
  }
  /**
   * Looks for a match in the `Directories.saved` folder.
   * If there's no match found, it returns null.
   * @param id watermark id
   */
  static load(id) {
    const filepath = import_path11.default.join(this.folder, id);
    const exists = import_fs14.default.existsSync(filepath);
    if (!exists) {
      throw new Error("404");
    }
    return import_fs14.default.createReadStream(filepath);
  }
  /**
   * checks if a watermark exists
   * @param id watermark id
   * @returns whether or not it exists
   */
  static exists(id) {
    const filepath = import_path11.default.join(this.folder, id);
    const exists = import_fs14.default.existsSync(filepath);
    return exists;
  }
  /**
   * Saves the watermark to the `Directories.saved` folder.
   * @param data watermark data as a stream
   * @param id watermark id, if replacing a watermark
   * @returns id
   */
  static save(data, ext, id) {
    if (typeof id == "undefined") {
      id = `${generateId()}.${ext}`;
    }
    return new Promise((res, rej) => {
      const filepath = import_path11.default.join(this.folder, id);
      const readStream = import_fs14.default.createWriteStream(filepath);
      data.pipe(readStream);
      data.on("end", () => {
        readStream.close();
        if (!database_default.get("watermarks", id)) {
          database_default.insert("watermarks", {
            id
          });
        }
        res(id);
      });
      data.on("error", () => {
        rej();
      });
    });
  }
  /**
   * checks for watermark in saved folder, deletes if exists
   * deletes db entry
   * @param id watermark id
   */
  static delete(id) {
    const filepath = import_path11.default.join(this.folder, id);
    const exists = import_fs14.default.existsSync(filepath);
    if (exists) {
      import_fs14.default.unlinkSync(filepath);
    }
    database_default.delete("watermarks", id);
  }
};
WatermarkModel.folder = directories_default.asset;

// src/main/server/routes/watermark.ts
var url = `${"http://127.0.0.1"}:${"4343"}`;
var XML_HEADER = '<?xml version="1.0" encoding="utf-8"?>';
var group7 = new import_httpz7.Group();
group7.route("POST", /\/goapi\/assignwatermark\/movie\/([\S]+)\/([\S]+)/, (req, res) => {
  const mId = req.matches[1];
  let wId = req.matches[2];
  if (wId == "0dhteqDBt5nY") {
    wId = void 0;
  } else if (wId != "0vTLbQy9hG7k" && !WatermarkModel.exists(wId)) {
    return res.status(404).end("1Watermark does not exist");
  }
  if (MovieModel.setWatermark(mId, wId)) {
    res.end("0");
    res.log(`Watermark #${wId} assigned to movie #${mId}`);
  } else {
    res.status(404).end("1Movie does not exist");
  }
});
group7.route("POST", "/api/watermark/set_default", (req, res) => {
  let id = req.body.id;
  if (typeof id == "undefined") {
    id = "none";
  } else if (id != "0vTLbQy9hG7k" && !WatermarkModel.exists(id)) {
    return res.status(404).json({ msg: "watermark not exist!" });
  }
  settings_default.defaultWatermark = id;
  res.end();
  res.log("Default watermark set to #" + id);
});
group7.route("GET", "/api/watermark/list", (req, res) => {
  const list = WatermarkModel.list().map((w) => {
    w.thumbnail = `${url}/watermarks/${w.id}`;
    return w;
  });
  res.json(list);
});
group7.route("POST", "/goapi/getUserWatermarks/", (req, res) => {
  let wId = null;
  const mId = req.body.movieId;
  if (mId) {
    const movie = database_default.get("movies", mId);
    if (!movie) {
      return res.status(404).end();
    }
    wId = movie.data.watermark;
  } else {
    const { defaultWatermark } = settings_default;
    wId = defaultWatermark ? defaultWatermark : null;
  }
  const list = WatermarkModel.list();
  res.setHeader("Content-Type", "application/xml");
  res.end(`${XML_HEADER}<watermarks>${list.map((w) => `<watermark id="${w.id}" thumbnail="${url}/watermarks/${w.id}"/>`).join("")}${wId !== null ? `<preview>${wId}</preview>` : ""}</watermarks>`);
});
group7.route("GET", /^\/watermarks\/([\S]*)$/, (req, res) => {
  let id = req.matches[1];
  if (!id) {
    return res.status(400).end();
  }
  try {
    const ext = id.split(".")[1] || "xml";
    const extensionIndex = [...import_file_type2.extensions].indexOf(ext);
    if (extensionIndex < 0) {
      return res.status(400).end();
    }
    const mime = [...import_file_type2.mimeTypes][extensionIndex];
    const readStream = WatermarkModel.load(id);
    res.setHeader("Content-Type", mime);
    readStream.pipe(res);
  } catch (e) {
    if (e == "404") {
      return res.status(404).end();
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
    res.status(500).end();
  }
});
group7.route("POST", "/goapi/getMovieInfo/", (req, res) => {
  const mId = req.body.movieId;
  const movie = database_default.get("movies", mId);
  if (!movie) {
    return res.status(400).end("1Movie not found.");
  }
  const wId = movie.data.watermark;
  res.setHeader("Content-Type", "application/xml");
  res.end(`${XML_HEADER}<watermarks>${typeof wId == "undefined" ? (
    // no watermark
    `<watermark style="octanuary"/>`
  ) : wId == "0vTLbQy9hG7k" ? (
    // default watermark
    ""
  ) : (
    // custom watermark
    `<watermark>${url}/watermarks/${wId}</watermark>`
  )}</watermarks>`);
});
group7.route("POST", "/api/watermark/save", async (req, res) => {
  var _a;
  if (WatermarkModel.list().length >= 20) {
    return res.status(400).json({ msg: "Maximum # of watermarks reached" });
  }
  const file = req.files.image;
  if (typeof file === "undefined") {
    return res.status(400).json({ msg: "Missing required parameters" });
  }
  let id = req.body.id;
  const { filepath } = file;
  let ext = (_a = await (0, import_file_type2.fromFile)(filepath)) == null ? void 0 : _a.ext;
  if (typeof ext === "undefined") {
    return res.status(400).json({ msg: "File type could not be determined" });
  }
  if (allowed_file_types_default["watermark"].indexOf(ext) < 0) {
    return res.status(400).json({ msg: "Invalid file type" });
  }
  let stream2;
  if (ext == "webp" || ext == "tif" || ext == "avif") {
    ext = "png";
    stream2 = (0, import_sharp2.default)(filepath).toFormat("png");
  } else {
    stream2 = (0, import_fs15.createReadStream)(filepath);
  }
  stream2.pause();
  id = await WatermarkModel.save(stream2, ext, id);
  res.json({
    id,
    thumbnail: `${url}/watermarks/${id}`
  });
});
group7.route("POST", "/api/watermark/delete", (req, res) => {
  const id = req.body.id;
  if (typeof id == "undefined") {
    return res.status(404).json({ msg: "Missing required fields" });
  }
  if (settings_default.defaultWatermark == id) {
    settings_default.defaultWatermark = "none";
  }
  WatermarkModel.delete(id);
  res.end();
  res.log("Deleted watermark #" + id);
});
var watermark_default = group7;

// src/main/server/routes/waveform.ts
var import_fs17 = __toESM(require("fs"));
var import_httpz8 = __toESM(require_lib());
var import_path13 = __toESM(require("path"));

// src/main/server/models/waveform.ts
var import_fs16 = __toESM(require("fs"));
var import_path12 = __toESM(require("path"));
var WaveformModel = class {
  /**
   * Looks for a match in the `Directories.saved` folder.
   * If there's no match found, it returns null.
   * @param id asset id
   */
  static load(id) {
    const filepath = import_path12.default.join(this.folder, id + ".wf");
    const exists = import_fs16.default.existsSync(filepath);
    if (!exists) {
      throw new Error("404");
    }
    return import_fs16.default.readFileSync(filepath);
  }
  /**
   * Saves the waveform to the `Directories.saved` folder.
   * @param wf waveform data
   * @param id asset id
   */
  static save(wf, id) {
    import_fs16.default.writeFileSync(import_path12.default.join(this.folder, id + ".wf"), wf);
  }
};
WaveformModel.folder = directories_default.cache;

// src/main/server/routes/waveform.ts
var group8 = new import_httpz8.default.Group();
group8.route("POST", "/goapi/getWaveform/", async (req, res) => {
  const SHOW_WAVEFORMS = settings_default.showWaveforms;
  if (SHOW_WAVEFORMS) {
    const id = req.body.wfid;
    if (!id) {
      return res.status(500).end("Missing one or more fields.");
    }
    try {
      const waveform = WaveformModel.load(id);
      waveform ? res.status(200).end(waveform) : res.status(404).end();
    } catch (err) {
      if (err == "404") {
        return res.status(404).end();
      }
      console.log(req.parsedUrl.pathname, "failed. Error:", err);
      res.status(500).end();
    }
  } else {
    const filepath = import_path13.default.join(directories_default.static, "waveform.txt");
    if (import_fs17.default.existsSync(filepath)) {
      import_fs17.default.createReadStream(filepath).pipe(res);
    } else {
      res.status(404).end("0");
    }
  }
});
group8.route("POST", "/goapi/saveWaveform/", (req, res) => {
  const { waveform } = req.body;
  const id = req.body.wfid;
  if (!id) {
    return res.status(500).end("Missing one or more fields.");
  }
  try {
    WaveformModel.save(waveform, id);
    res.end("0");
  } catch (e) {
    if (e == "404") {
      return res.status(404).end("1");
    }
    console.error(req.parsedUrl.pathname, "failed. Error:", e);
  }
});
var waveform_default = group8;

// src/main/server/routes/index.ts
var IS_DEV = import_electron.app.commandLine.getSwitchValue("dev").length > 0;
var group9 = new import_httpz9.default.Group();
group9.add(asset_default);
group9.add(char_default);
group9.add(movie_default);
group9.add(theme_default);
group9.add(settings_default2);
group9.add(tts_default);
group9.add(watermark_default);
group9.add(waveform_default);
group9.route("POST", "/goapi/getCCPreMadeCharacters", (_, r) => {
  r.end();
});
group9.route("POST", "/api_v2/team/members", (_, r) => {
  r.json({ status: "ok", data: [] });
});
group9.route("GET", "/goapi/getAssetTags", (_, r) => {
  r.json([]);
});
group9.route("POST", "/goapi/getUserFontList/", (_, r) => {
  r.json({ status: "ok" });
});
group9.route("POST", "/api_v2/studio_preference/get", (_, r) => {
  r.json({ status: "ok", data: [] });
});
group9.route("POST", "/api_v2/text_component/get_list", (_, r) => {
  r.json({ status: "ok", data: [] });
});
group9.route("POST", "/api_v2/text_component/add", (_, r) => {
  r.json({ status: "ok", data: [] });
});
group9.route("OPTIONS", "*", (req, res) => {
  const origin = req.headers.origin;
  if (!origin.includes("127.0.0.1") && !(origin.includes("localhost") && !origin.includes("."))) {
    return res.status(400).end();
  }
  res.writeHead(200, {
    "access-control-allow-headers": "*",
    "access-control-allow-origin": "*"
  }).end();
});
if (!IS_DEV) {
  group9.route("*", "*", async (req, res) => {
    if (res.writableEnded) {
      return;
    }
    await (0, import_serve_handler.default)(req, res, {
      public: (0, import_path14.join)(__dirname, "renderer"),
      headers: {
        "Cache-Control": "no-store"
      }
    });
  });
}
var routes_default = group9;

// src/main/server/staticServer.ts
var import_serve_handler2 = __toESM(require_src());
var import_node_zip4 = __toESM(require_node_zip());
var import_path15 = __toESM(require("path"));
var import_fs18 = require("fs");
var STATIC_SERVER_HOST2 = "http://127.0.0.1";
var STATIC_SERVER_PORT2 = "4664";
var ccCharObject2Xml = (char, themeId) => `<char id="${char.id}" name="${char.name || "Untitled"}" cc_theme_id="${themeId}" thumbnail_url="${STATIC_SERVER_HOST2}:${STATIC_SERVER_PORT2}/thumbnails/${char.id}.png" copyable="Y">
		<tags>${themeId},_free,_cat:${char.category || "Stock characters"}</tags>
	</char>`;
var themeZipPattern = /^\/store\/[\da-zA-Z]+\/([\S]+)\/\1.zip$/;
var themeXmlPattern = /^\/store\/[\da-zA-Z]+\/([\S]+)\/theme.xml$/;
async function handleStudioTheme(themeId, returnZip, res) {
  const filepath = import_path15.default.join(directories_default.store, themeId, "theme.xml");
  const themeXml = fixThemeXml(themeId, (0, import_fs18.readFileSync)(filepath));
  if (returnZip) {
    const zip = import_node_zip4.default.create();
    fileUtil_default.addToZip(zip, "theme.xml", themeXml);
    res.end(await zip.zip());
  } else {
    res.end(themeXml);
  }
}
function fixThemeXml(themeId, themeXml) {
  const ccThemeIdStart = themeXml.indexOf('cc_theme_id="') + 13;
  if (ccThemeIdStart == 12) {
    return themeXml;
  }
  const ccThemeIdEnd = themeXml.indexOf('"', ccThemeIdStart);
  const ccThemeId = themeXml.subarray(ccThemeIdStart, ccThemeIdEnd).toString();
  const stockChars = readStockCCChars(themeId);
  const charBlock = Buffer.from(
    stockChars.map((c) => {
      return ccCharObject2Xml(c, ccThemeId);
    }).join("")
  );
  const endInd = themeXml.indexOf("</theme>");
  return Buffer.concat([
    themeXml.subarray(0, endInd),
    charBlock,
    Buffer.from("</theme>")
  ]);
}
function readStockCCChars(themeId) {
  const filepath = import_path15.default.join(directories_default.static, "characters/index.json");
  const contents = (0, import_fs18.readFileSync)(filepath, {
    encoding: "utf-8"
  });
  if (contents.indexOf(themeId) == -1) {
    return [];
  }
  const stockChars = JSON.parse(contents);
  return stockChars[themeId];
}
async function staticServer(req, res) {
  const themeXmlMatch = req.url.match(themeXmlPattern);
  if (themeXmlMatch) {
    return handleStudioTheme(themeXmlMatch[1], false, res);
  }
  const themeZipMatch = req.url.match(themeZipPattern);
  if (themeZipMatch) {
    return handleStudioTheme(themeZipMatch[1], true, res);
  }
  await (0, import_serve_handler2.default)(req, res, {
    public: directories_default.static,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

// src/main/server/index.ts
function startAll() {
  startStaticServer();
  startAPIServer();
}
function startAPIServer() {
  const server = new import_httpz10.default.Server();
  server.add(reqBody);
  server.add(resLog);
  server.add(routes_default);
  server.listen("4343", () => {
    console.log(`API server has started! Listening on port ${"4343"}`);
  });
  return server;
}
function startStaticServer() {
  const server = import_http2.default.createServer(staticServer);
  server.listen("4664", () => {
    console.log(`Static server has started! Listening on port ${"4664"}`);
  });
}

// src/main/index.ts
var env2 = Object.assign(process.env, require_env(), require_config());
var IS_DEV2 = import_electron2.app.commandLine.getSwitchValue("dev").length > 0;
startAll();
if (settings_default.saveLogFiles) {
  const filePath = (0, import_path16.join)(directories_default.log, (/* @__PURE__ */ new Date()).valueOf() + ".txt");
  const writeStream = (0, import_fs19.createWriteStream)(filePath);
  console.log = console.error = console.warn = function(c) {
    writeStream.write(c + "\n");
    process.stdout.write(c + "\n");
  };
  process.on("exit", () => {
    console.log("Exiting...");
    writeStream.close();
  });
}
var pluginName;
switch (process.platform) {
  case "win32": {
    pluginName = "../resources/extensions/pepflashplayer.dll";
    break;
  }
  case "darwin": {
    pluginName = "../resources/extensions/PepperFlashPlayer.plugin";
    break;
  }
  case "linux": {
    pluginName = "../resources/extensions/libpepflashplayer.so";
    import_electron2.app.commandLine.appendSwitch("no-sandbox");
    break;
  }
  default: {
    throw new Error("You are running Wrapper: Offline on an unsupported platform.");
  }
}
import_electron2.app.commandLine.appendSwitch("ppapi-flash-path", (0, import_path16.join)(__dirname, pluginName));
import_electron2.app.commandLine.appendSwitch("ppapi-flash-version", "32.0.0.371");
import_electron2.app.commandLine.appendSwitch("disable-http-cache");
var mainWindow;
var root;
var createWindow = () => {
  mainWindow = new import_electron2.BrowserWindow({
    width: 1200,
    height: 700,
    title: "Wrapper: Offline",
    icon: (0, import_path16.join)(__dirname, "app/favicon.ico"),
    webPreferences: {
      preload: (0, import_path16.join)(__dirname, "preload.js"),
      plugins: true,
      contextIsolation: true
    }
  });
  setMenuBar(mainWindow);
  import_electron2.ipcMain.on("exit", () => process.exit(0));
  import_electron2.ipcMain.on("open-discord", openDiscord);
  import_electron2.ipcMain.on("open-faq", openFaq);
  import_electron2.ipcMain.on("open-github", openGitHub);
  import_electron2.ipcMain.on("open-data-folder", openDataFolder);
  let host, port;
  if (IS_DEV2) {
    host = import_electron2.app.commandLine.getSwitchValue("host");
    port = import_electron2.app.commandLine.getSwitchValue("port");
  } else {
    host = "http://127.0.0.1";
    port = "4343";
  }
  root = `${host}:${port}`;
  mainWindow.loadURL(root);
  mainWindow.on("closed", () => process.exit(0));
};
async function openDiscord() {
  await import_electron2.shell.openExternal("https://discord.gg/Kf7BzSw");
}
async function openFaq() {
  await import_electron2.shell.openExternal("https://github.com/wrapper-offline/wrapper-offline/wiki/FAQ");
}
async function openGitHub() {
  await import_electron2.shell.openExternal("https://github.com/wrapper-offline/wrapper-offline");
}
async function openDataFolder() {
  await import_electron2.shell.openPath(directories_default.userData);
}
import_electron2.app.whenReady().then(() => {
  setTimeout(createWindow, 2e3);
  import_electron2.app.on("activate", () => {
    if (import_electron2.BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});
import_electron2.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") import_electron2.app.quit();
});
function setMenuBar(mainWindow2) {
  mainWindow2.setAutoHideMenuBar(settings_default.hideNavbar);
  import_electron2.Menu.setApplicationMenu(import_electron2.Menu.buildFromTemplate([
    {
      label: "Home",
      click: () => {
        mainWindow2.loadURL(root);
      }
    },
    {
      label: "View",
      submenu: [
        { type: "separator" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { role: "resetZoom" },
        { type: "separator" },
        { role: "toggleDevTools" },
        { role: "reload" },
        { role: "forceReload" },
        { type: "separator" },
        { role: "minimize" },
        ...process.platform == "darwin" ? [
          { role: "front" },
          { type: "separator" },
          { role: "window" }
        ] : [
          { role: "close" }
        ]
      ]
    },
    {
      role: "help",
      submenu: [
        {
          label: "Discord",
          click: openDiscord
        },
        {
          label: "FAQ",
          click: openFaq
        },
        {
          label: "GitHub",
          click: openGitHub
        }
      ]
    }
  ]));
}
/*! Bundled license information:

ieee754/index.js:
  (*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

sax/lib/sax.js:
  (*! http://mths.be/fromcodepoint v0.1.0 by @mathias *)

mime-db/index.js:
  (*!
   * mime-db
   * Copyright(c) 2014 Jonathan Ong
   * MIT Licensed
   *)

mime-types/index.js:
  (*!
   * mime-types
   * Copyright(c) 2014 Jonathan Ong
   * Copyright(c) 2015 Douglas Christopher Wilson
   * MIT Licensed
   *)

bytes/index.js:
  (*!
   * bytes
   * Copyright(c) 2012-2014 TJ Holowaychuk
   * Copyright(c) 2015 Jed Watson
   * MIT Licensed
   *)

content-disposition/index.js:
  (*!
   * content-disposition
   * Copyright(c) 2014 Douglas Christopher Wilson
   * MIT Licensed
   *)

range-parser/index.js:
  (*!
   * range-parser
   * Copyright(c) 2012-2014 TJ Holowaychuk
   * Copyright(c) 2015-2016 Douglas Christopher Wilson
   * MIT Licensed
   *)
*/
