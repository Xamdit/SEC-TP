import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  ProductMaster,
  CreateProductMasterDto,
  UpdateProductMasterDto,
  ApiResponse,
  PaginatedResponse,
} from "../models/types";

@Injectable({
  providedIn: "root",
})
export class ProductMasterService {
  private apiUrl = "http://localhost:3000/api/product-masters";

  constructor(private http: HttpClient) {}

  getAll(
    page = 1,
    limit = 10,
    search?: string,
    category?: string
  ): Observable<PaginatedResponse<ProductMaster>> {
    let params = new HttpParams()
      .set("page", page.toString())
      .set("limit", limit.toString());

    if (search) params = params.set("search", search);
    if (category) params = params.set("category", category);

    return this.http.get<PaginatedResponse<ProductMaster>>(this.apiUrl, {
      params,
    });
  }

  getById(
    id: string,
    includeVariants = false
  ): Observable<ApiResponse<ProductMaster>> {
    let params = new HttpParams();
    if (includeVariants) params = params.set("includeVariants", "true");

    return this.http.get<ApiResponse<ProductMaster>>(`${this.apiUrl}/${id}`, {
      params,
    });
  }

  create(data: CreateProductMasterDto): Observable<ApiResponse<ProductMaster>> {
    return this.http.post<ApiResponse<ProductMaster>>(this.apiUrl, data);
  }

  update(
    id: string,
    data: UpdateProductMasterDto
  ): Observable<ApiResponse<ProductMaster>> {
    return this.http.put<ApiResponse<ProductMaster>>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  batchCreateVariants(
    id: string,
    variants: any[]
  ): Observable<ApiResponse<any[]>> {
    return this.http.post<ApiResponse<any[]>>(
      `${this.apiUrl}/${id}/variants/batch`,
      { variants }
    );
  }
}
